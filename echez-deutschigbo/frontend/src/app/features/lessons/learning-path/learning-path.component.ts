import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { LessonService } from '../../../core/services/lesson.service';
import { ProgressService } from '../../../core/services/progress.service';
import { UserStatsService } from '../../../core/services/user-stats.service';
import { ErrorHandlerService } from '../../../core/services/error-handler.service';
import { ToastService } from '../../../core/services/toast.service';
import { AuthService } from '../../../core/auth/auth.service';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { Unit, Lesson, LessonProgress, UserStats } from '../../../core/models';
import { LessonNodeComponent } from '../../../shared/components/lesson-node/lesson-node.component';
import { DailyGoalsSidebarComponent, DailyGoalData } from '../../../shared/components/daily-goals-sidebar/daily-goals-sidebar.component';
import { switchMap, catchError, finalize, take, map } from 'rxjs/operators';
import { of, forkJoin } from 'rxjs';

@Component({
  selector: 'app-learning-path',
  standalone: true,
  imports: [CommonModule, LessonNodeComponent, DailyGoalsSidebarComponent],
  templateUrl: './learning-path.component.html',
  styleUrl: './learning-path.component.css'
})
export class LearningPathComponent implements OnInit {
  private lessonService = inject(LessonService);
  private progressService = inject(ProgressService);
  private statsService = inject(UserStatsService);
  private router = inject(Router);
  private errorHandler = inject(ErrorHandlerService);
  private toastService = inject(ToastService);
  private authService = inject(AuthService);
  private firestore = inject(Firestore);

  units: Unit[] = [];
  lessonsByUnit: Map<string, Lesson[]> = new Map();
  userStats: UserStats | null = null;
  expandedUnits: Set<string> = new Set();

  // Reactive state with signals
  loading = signal<boolean>(true);
  error = signal<string | null>(null);
  dailyGoalTargetXP = signal<number>(20);

  // Computed daily goal data
  dailyGoalData = computed<DailyGoalData>(() => ({
    targetXP: this.dailyGoalTargetXP(),
    currentXP: Math.min(
      this.userStats?.totalXP || 0,
      this.dailyGoalTargetXP()
    )
  }));

  async ngOnInit(): Promise<void> {
    await this.loadDailyGoalFromFirestore();
    this.loadData();
  }

  loadData(): void {
    this.loading.set(true);
    this.error.set(null);

    // Load units and their lessons using proper RxJS operators
    this.lessonService.getAllUnits().pipe(
      take(1),
      switchMap(units => {
        this.units = units.sort((a, b) => a.order - b.order);
        
        // Auto-expand first unit
        if (this.units.length > 0) {
          const activeUnit = this.findActiveUnit();
          this.expandedUnits.add(activeUnit?.id || this.units[0].id);
        }

        // Load all unit lessons in parallel using forkJoin
        if (units.length === 0) return of([]);
        
        const lessonObservables = units.map(unit =>
          this.lessonService.getUnitLessons(unit.id).pipe(
            take(1),
            map(lessons => ({ unitId: unit.id, lessons })),
            catchError(() => of({ unitId: unit.id, lessons: [] }))
          )
        );

        return forkJoin(lessonObservables);
      }),
      catchError(error => {
        this.errorHandler.handleError(error, 'Load lessons');
        this.error.set('Failed to load lessons');
        this.toastService.error('Failed to load lessons');
        return of([]);
      })
    ).subscribe(results => {
      // Update lessonsByUnit map
      if (Array.isArray(results)) {
        results.forEach(({ unitId, lessons }) => {
          this.lessonsByUnit.set(unitId, lessons);
        });
      }
    });

    // Load user stats (separate subscription)
    this.statsService.getUserStats().pipe(
      take(1),
      catchError(error => {
        this.errorHandler.handleError(error, 'Load user stats');
        this.error.set('Failed to load stats');
        this.toastService.error('Failed to load stats');
        return of(null);
      }),
      finalize(() => this.loading.set(false))
    ).subscribe(stats => {
      this.userStats = stats;
    });
  }

  // Load daily goal from Firestore instead of localStorage
  private async loadDailyGoalFromFirestore(): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) {
      this.dailyGoalTargetXP.set(20); // default
      return;
    }

    try {
      const goalDoc = await this.errorHandler.retryOperation(
        () => getDoc(doc(this.firestore, `users/${user.uid}/settings/dailyGoal`)),
        3,
        'Load daily goal'
      );

      if (goalDoc.exists()) {
        const data = goalDoc.data();
        this.dailyGoalTargetXP.set(data['targetXP'] || 20);
      } else {
        // Set default and save to Firestore
        this.dailyGoalTargetXP.set(20);
        await this.saveDailyGoalToFirestore(20);
      }
    } catch (error) {
      this.errorHandler.handleError(error, 'Load daily goal');
      this.dailyGoalTargetXP.set(20); // fallback to default
    }
  }

  // Save daily goal to Firestore
  private async saveDailyGoalToFirestore(targetXP: number): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) return;

    try {
      await this.errorHandler.retryOperation(
        () => setDoc(
          doc(this.firestore, `users/${user.uid}/settings/dailyGoal`),
          { 
            targetXP, 
            updatedAt: new Date(),
            userId: user.uid
          },
          { merge: true }
        ),
        3,
        'Save daily goal'
      );
    } catch (error) {
      this.errorHandler.handleError(error, 'Save daily goal');
      this.toastService.error('Failed to save daily goal');
      throw error;
    }
  }

  private findActiveUnit(): Unit | undefined {
    // Find the unit containing the next incomplete lesson
    for (const unit of this.units) {
      const lessons = this.lessonsByUnit.get(unit.id) || [];
      for (const lesson of lessons) {
        if (this.isLessonUnlocked(lesson.id)) {
          const progress = this.getLessonProgress(lesson.id);
          if (!progress || progress.completionCount === 0) {
            return unit;
          }
        }
      }
    }
    return this.units[0];
  }

  toggleUnit(unitId: string): void {
    if (this.expandedUnits.has(unitId)) {
      this.expandedUnits.delete(unitId);
    } else {
      this.expandedUnits.add(unitId);
    }
  }

  getLessonProgress(lessonId: string): LessonProgress | undefined {
    return this.progressService.getLessonProgress(lessonId);
  }

  isLessonUnlocked(lessonId: string): boolean {
    return this.lessonService.isLessonUnlocked(lessonId);
  }

  getLessonPosition(index: number): 'left' | 'center' | 'right' {
    const pattern = ['center', 'left', 'right', 'center', 'left', 'right'];
    return pattern[index % pattern.length] as 'left' | 'center' | 'right';
  }

  onLessonClick(lesson: Lesson): void {
    if (this.isLessonUnlocked(lesson.id)) {
      this.router.navigate(['/lessons', lesson.id]);
    }
  }

  continueToNextLesson(): void {
    // Find the first incomplete lesson
    for (const unit of this.units) {
      const lessons = this.lessonsByUnit.get(unit.id) || [];
      for (const lesson of lessons) {
        if (this.isLessonUnlocked(lesson.id)) {
          const progress = this.getLessonProgress(lesson.id);
          if (!progress || progress.completionCount === 0) {
            this.router.navigate(['/lessons', lesson.id]);
            return;
          }
        }
      }
    }
    
    // If all lessons completed, navigate to first lesson
    if (this.units.length > 0) {
      const firstLessons = this.lessonsByUnit.get(this.units[0].id) || [];
      if (firstLessons.length > 0) {
        this.router.navigate(['/lessons', firstLessons[0].id]);
      }
    }
  }

  isTreasureUnlocked(lessonId: string): boolean {
    const progress = this.getLessonProgress(lessonId);
    return progress ? progress.completionCount > 0 : false;
  }

  // NEW: Update daily goal in Firestore
  async updateDailyGoal(newGoal: number): Promise<void> {
    this.dailyGoalTargetXP.set(newGoal);
    
    try {
      await this.saveDailyGoalToFirestore(newGoal);
      this.toastService.success('Daily goal updated!');
    } catch (error) {
      // Error already handled by saveDailyGoalToFirestore
      // Revert to previous value on error
      const user = this.authService.currentUser();
      if (user) {
        await this.loadDailyGoalFromFirestore();
      }
    }
  }

  getUnitProgressPercentage(unitId: string): number {
    const lessons = this.lessonsByUnit.get(unitId) || [];
    if (lessons.length === 0) return 0;
    
    const completed = lessons.filter(l => {
      const p = this.getLessonProgress(l.id);
      return p && p.completionCount > 0;
    }).length;
    
    return Math.round((completed / lessons.length) * 100);
  }
}

