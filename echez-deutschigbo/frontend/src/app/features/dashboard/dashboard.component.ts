import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';
import { LessonService } from '../../core/services/lesson.service';
import { ProgressService } from '../../core/services/progress.service';
import { UserStatsService } from '../../core/services/user-stats.service';
import { ErrorHandlerService } from '../../core/services/error-handler.service';
import { ToastService } from '../../core/services/toast.service';
import { UserStats, Lesson } from '../../core/models';
import { switchMap, catchError, finalize, take, map } from 'rxjs/operators';
import { of, combineLatest } from 'rxjs';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css'
})
export class DashboardComponent implements OnInit {
  authService: AuthService = inject(AuthService);
  private lessonService = inject(LessonService);
  private progressService = inject(ProgressService);
  private statsService = inject(UserStatsService);
  private errorHandler = inject(ErrorHandlerService);
  private toastService = inject(ToastService);

  userStats: UserStats | null = null;
  nextLesson: Lesson | null = null;

  // Reactive state with signals
  loading = signal<boolean>(true);
  error = signal<string | null>(null);
  lessonsCompleted = signal<number>(0);

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading.set(true);
    this.error.set(null);

    // Load user stats (separate subscription, simple)
    this.statsService.getUserStats().pipe(
      take(1),
      catchError(error => {
        this.errorHandler.handleError(error, 'Load user stats');
        this.error.set('Failed to load stats');
        this.toastService.error('Failed to load stats');
        return of(null);
      })
    ).subscribe(stats => {
      this.userStats = stats;
    });

    // Load lessons progress
    this.progressService.getAllProgress().pipe(
      take(1),
      catchError(error => {
        this.errorHandler.handleError(error, 'Load progress');
        return of([]);
      })
    ).subscribe(progress => {
      this.lessonsCompleted.set(
        progress.filter(p => p.completionCount > 0).length
      );
    });

    // Find next lesson using RxJS operators (NO NESTING)
    this.lessonService.getAllUnits().pipe(
      take(1),
      switchMap(units => {
        if (units.length === 0) return of([]);
        
        // Load all unit lessons in parallel
        const lessonObservables = units.map(unit =>
          this.lessonService.getUnitLessons(unit.id).pipe(
            take(1),
            catchError(() => of([]))
          )
        );
        
        return combineLatest(lessonObservables).pipe(
          map((allLessons: Lesson[][]) => allLessons.flat())
        );
      }),
      catchError(error => {
        this.errorHandler.handleError(error, 'Load lessons');
        this.error.set('Failed to load lessons');
        this.toastService.error('Failed to load lessons');
        return of([]);
      }),
      finalize(() => this.loading.set(false))
    ).subscribe(lessons => {
      // Find first incomplete lesson
      this.nextLesson = lessons.find((lesson: Lesson) => {
        if (!this.lessonService.isLessonUnlocked(lesson.id)) return false;
        const progress = this.progressService.getLessonProgress(lesson.id);
        return !progress || progress.completionCount === 0;
      }) || null;
    });
  }
}

