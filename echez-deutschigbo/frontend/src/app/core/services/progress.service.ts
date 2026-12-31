import { Injectable, inject, signal, computed } from '@angular/core';
import { Observable, BehaviorSubject, from } from 'rxjs';
import { map } from 'rxjs/operators';
import { Firestore, doc, setDoc, getDoc, collection, getDocs } from '@angular/fire/firestore';
import { AuthService } from '../auth/auth.service';
import { LessonProgress, LessonLevel } from '../models';
import { ErrorHandlerService } from './error-handler.service';
import { LoadingService } from './loading.service';

/**
 * ProgressService - Manages user lesson progress and unlocking
 * 
 * Responsibilities:
 * - Track lesson completion and scores
 * - Calculate lesson levels (bronze, silver, gold)
 * - Manage lesson unlocking based on prerequisites
 * - Persist progress to Firestore
 * - Provide real-time progress updates
 */
@Injectable({
  providedIn: 'root'
})
export class ProgressService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);
  private errorHandler = inject(ErrorHandlerService);
  private loadingService = inject(LoadingService);

  // Real-time progress tracking
  private userProgressSubject = new BehaviorSubject<LessonProgress[]>([]);
  userProgress$ = this.userProgressSubject.asObservable();

  // Signal for reactive components
  currentProgress = signal<LessonProgress[]>([]);

  // Loading state
  isLoading = this.loadingService.getLoadingSignal('progress-init');

  constructor() {
    this.initializeProgress();
  }

  /**
   * Initialize progress from Firestore
   */
  private async initializeProgress(): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) {
      this.userProgressSubject.next([]);
      this.currentProgress.set([]);
      return;
    }

    await this.loadingService.withLoading('progress-init', async () => {
      try {
        const progressSnapshot = await this.errorHandler.retryOperation(
          () => getDocs(collection(this.firestore, `users/${user.uid}/lessonProgress`)),
          3,
          'Load progress'
        );

        const progress = progressSnapshot.docs.map(doc => ({
          ...doc.data(),
          createdAt: doc.data()['createdAt']?.toDate() || new Date(),
          updatedAt: doc.data()['updatedAt']?.toDate() || new Date()
        })) as LessonProgress[];

        this.userProgressSubject.next(progress);
        this.currentProgress.set(progress);

        if (progress.length === 0) {
          await this.unlockFirstLesson();
        }
      } catch (error) {
        this.errorHandler.handleError(error, 'Initialize Progress');
        await this.unlockFirstLesson();
      }
    });
  }

  private async unlockFirstLesson(): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) return;

    const firstLessonProgress: LessonProgress = {
      lessonId: 'lesson-001',
      userId: user.uid,
      level: 'bronze',
      completionCount: 0,
      bestScore: 0,
      isUnlocked: true,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    try {
      await this.saveProgressToFirestore(firstLessonProgress);
      this.userProgressSubject.next([firstLessonProgress]);
      this.currentProgress.set([firstLessonProgress]);
    } catch (error) {
      this.errorHandler.handleError(error, 'Unlock first lesson');
    }
  }

  getLessonProgress(lessonId: string): LessonProgress | undefined {
    return this.userProgressSubject.value.find(p => p.lessonId === lessonId);
  }

  getLessonProgress$(lessonId: string): Observable<LessonProgress | null> {
    return this.userProgress$.pipe(
      map(progress => progress.find(p => p.lessonId === lessonId) || null)
    );
  }

  getAllProgress(): Observable<LessonProgress[]> {
    return this.userProgress$;
  }

  isLessonUnlocked(lessonId: string, prerequisites?: string[]): boolean {
    const progress = this.getLessonProgress(lessonId);
    if (progress) return progress.isUnlocked;
    if (!prerequisites || prerequisites.length === 0) return true;
    return prerequisites.every(prereqId => {
      const prereqProgress = this.getLessonProgress(prereqId);
      return prereqProgress && prereqProgress.completionCount > 0;
    });
  }

  async completeLesson(lessonId: string, score: number, nextLessonId?: string): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) {
      throw new Error('User must be authenticated to save progress');
    }

    const progress = [...this.userProgressSubject.value];
    let existingProgress = progress.find(p => p.lessonId === lessonId);

    if (existingProgress) {
      existingProgress.completionCount++;
      existingProgress.bestScore = Math.max(existingProgress.bestScore, score);
      existingProgress.level = this.calculateLevel(existingProgress.completionCount, score);
      existingProgress.updatedAt = new Date();
      await this.saveProgressToFirestore(existingProgress);
    } else {
      const newProgress: LessonProgress = {
        lessonId,
        userId: user.uid,
        level: this.calculateLevel(1, score),
        completionCount: 1,
        bestScore: score,
        isUnlocked: true,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      progress.push(newProgress);
      await this.saveProgressToFirestore(newProgress);
    }

    if (nextLessonId) {
      await this.unlockLesson(nextLessonId);
    }

    this.userProgressSubject.next([...progress]);
    this.currentProgress.set([...progress]);
  }

  async unlockLesson(lessonId: string): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) return;

    try {
      const progress = [...this.userProgressSubject.value];
      const existing = progress.find(p => p.lessonId === lessonId);

      if (!existing) {
        const newProgress: LessonProgress = {
          lessonId,
          userId: user.uid,
          level: 'bronze',
          completionCount: 0,
          bestScore: 0,
          isUnlocked: true,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        progress.push(newProgress);
        await this.saveProgressToFirestore(newProgress);
        this.userProgressSubject.next([...progress]);
        this.currentProgress.set([...progress]);
      } else if (!existing.isUnlocked) {
        existing.isUnlocked = true;
        existing.updatedAt = new Date();
        await this.saveProgressToFirestore(existing);
        this.userProgressSubject.next([...progress]);
        this.currentProgress.set([...progress]);
      }
    } catch (error) {
      this.errorHandler.handleError(error, 'Unlock lesson');
    }
  }

  private calculateLevel(completionCount: number, score: number): LessonLevel {
    if (completionCount >= 3 && score >= 90) return 'gold';
    if (completionCount >= 2 && score >= 80) return 'silver';
    return 'bronze';
  }

  private async saveProgressToFirestore(progress: LessonProgress): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    await this.errorHandler.retryOperation(
      () => setDoc(
        doc(this.firestore, `users/${user.uid}/lessonProgress/${progress.lessonId}`),
        {
          ...progress,
          userId: user.uid,
          updatedAt: new Date()
        },
        { merge: true }
      ),
      3,
      'Save progress'
    );
  }

  async resetLessonProgress(lessonId: string): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) return;

    try {
      const progress = [...this.userProgressSubject.value];
      const index = progress.findIndex(p => p.lessonId === lessonId);

      if (index !== -1) {
        progress[index] = {
          ...progress[index],
          completionCount: 0,
          bestScore: 0,
          level: 'bronze',
          updatedAt: new Date()
        };
        await this.saveProgressToFirestore(progress[index]);
        this.userProgressSubject.next([...progress]);
        this.currentProgress.set([...progress]);
      }
    } catch (error) {
      this.errorHandler.handleError(error, 'Reset lesson progress');
    }
  }

  getCompletionPercentage(totalLessons: number): Observable<number> {
    return this.userProgress$.pipe(
      map(progress => {
        if (totalLessons === 0) return 0;
        const completed = progress.filter(p => p.completionCount > 0).length;
        return Math.round((completed / totalLessons) * 100);
      })
    );
  }

  async refreshProgress(): Promise<void> {
    await this.initializeProgress();
  }
}
