import { Injectable, inject, signal } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { AuthService } from '../auth/auth.service';
import { UserStats } from '../models';
import { ErrorHandlerService } from './error-handler.service';
import { LoadingService } from './loading.service';

/**
 * UserStatsService - Manages user statistics and achievements
 * 
 * Responsibilities:
 * - Track XP (experience points)
 * - Manage daily streaks
 * - Calculate user level/rank
 * - Track lessons completed and words learned
 * - Persist stats to Firestore
 */
@Injectable({
  providedIn: 'root'
})
export class UserStatsService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);
  private errorHandler = inject(ErrorHandlerService);
  private loadingService = inject(LoadingService);

  // Real-time stats tracking
  private userStatsSubject = new BehaviorSubject<UserStats>(this.getDefaultStats());
  userStats$ = this.userStatsSubject.asObservable();

  // Signal for reactive components
  currentStats = signal<UserStats>(this.getDefaultStats());

  // Loading state
  isLoading = this.loadingService.getLoadingSignal('stats-init');

  constructor() {
    this.initializeStats();
  }

  /**
   * Get default stats for new users
   */
  private getDefaultStats(): UserStats {
    const user = this.authService.currentUser();
    return {
      userId: user?.uid || '',
      totalXP: 0,
      currentStreak: 0,
      longestStreak: 0,
      lessonsCompleted: 0,
      wordsLearned: 0,
      totalPracticeTime: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Initialize stats from Firestore
   */
  private async initializeStats(): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) {
      this.userStatsSubject.next(this.getDefaultStats());
      this.currentStats.set(this.getDefaultStats());
      return;
    }

    await this.loadingService.withLoading('stats-init', async () => {
      try {
        const statsDoc = await this.errorHandler.retryOperation(
          () => getDoc(doc(this.firestore, `users/${user.uid}/stats/overall`)),
          3,
          'Load user stats'
        );

        if (statsDoc.exists()) {
          const stats = {
            ...statsDoc.data(),
            userId: user.uid,
            createdAt: statsDoc.data()['createdAt']?.toDate() || new Date(),
            updatedAt: statsDoc.data()['updatedAt']?.toDate() || new Date(),
            lastPracticeDate: statsDoc.data()['lastPracticeDate']?.toDate()
          } as UserStats;

          this.userStatsSubject.next(stats);
          this.currentStats.set(stats);
        } else {
          const defaultStats = this.getDefaultStats();
          await this.saveStatsToFirestore(defaultStats);
          this.userStatsSubject.next(defaultStats);
          this.currentStats.set(defaultStats);
        }
      } catch (error) {
        this.errorHandler.handleError(error, 'Initialize user stats');
        const defaultStats = this.getDefaultStats();
        this.userStatsSubject.next(defaultStats);
        this.currentStats.set(defaultStats);
      }
    });
  }

  /**
   * Get current user stats
   */
  getUserStats(): Observable<UserStats> {
    return this.userStats$;
  }

  /**
   * Add XP to user's total
   */
  async addXP(xp: number): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) return;

    const stats = { ...this.userStatsSubject.value };
    stats.totalXP += xp;
    stats.updatedAt = new Date();

    // Update streak when user practices
    this.updateStreak(stats);

    await this.saveStatsToFirestore(stats);
    this.userStatsSubject.next(stats);
    this.currentStats.set(stats);
  }

  /**
   * Increment lessons completed
   */
  async incrementLessonsCompleted(): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) return;

    const stats = { ...this.userStatsSubject.value };
    stats.lessonsCompleted++;
    stats.updatedAt = new Date();

    await this.saveStatsToFirestore(stats);
    this.userStatsSubject.next(stats);
    this.currentStats.set(stats);
  }

  /**
   * Add words learned
   */
  async addWordsLearned(count: number): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) return;

    const stats = { ...this.userStatsSubject.value };
    stats.wordsLearned += count;
    stats.updatedAt = new Date();

    await this.saveStatsToFirestore(stats);
    this.userStatsSubject.next(stats);
    this.currentStats.set(stats);
  }

  /**
   * Add practice time (in minutes)
   */
  async addPracticeTime(minutes: number): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) return;

    const stats = { ...this.userStatsSubject.value };
    stats.totalPracticeTime += minutes;
    stats.updatedAt = new Date();

    await this.saveStatsToFirestore(stats);
    this.userStatsSubject.next(stats);
    this.currentStats.set(stats);
  }

  /**
   * Update daily streak logic
   */
  private updateStreak(stats: UserStats): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (!stats.lastPracticeDate) {
      // First time practicing
      stats.currentStreak = 1;
      stats.longestStreak = 1;
      stats.lastPracticeDate = today;
      return;
    }

    const lastPractice = new Date(stats.lastPracticeDate);
    lastPractice.setHours(0, 0, 0, 0);

    const daysDifference = Math.floor(
      (today.getTime() - lastPractice.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (daysDifference === 0) {
      // Already practiced today, no change
      return;
    } else if (daysDifference === 1) {
      // Consecutive day
      stats.currentStreak++;
      stats.longestStreak = Math.max(stats.currentStreak, stats.longestStreak);
    } else {
      // Streak broken
      stats.currentStreak = 1;
    }

    stats.lastPracticeDate = today;
  }

  /**
   * Calculate user level based on XP
   */
  getUserLevel(): number {
    const xp = this.userStatsSubject.value.totalXP;
    // Simple formula: level = floor(sqrt(XP / 100)) + 1
    return Math.floor(Math.sqrt(xp / 100)) + 1;
  }

  /**
   * Get XP needed for next level
   */
  getXPForNextLevel(): number {
    const currentLevel = this.getUserLevel();
    const nextLevel = currentLevel + 1;
    return Math.pow(nextLevel - 1, 2) * 100;
  }

  /**
   * Get progress to next level (0-100)
   */
  getProgressToNextLevel(): number {
    const currentXP = this.userStatsSubject.value.totalXP;
    const currentLevel = this.getUserLevel();
    const xpForCurrentLevel = Math.pow(currentLevel - 1, 2) * 100;
    const xpForNextLevel = this.getXPForNextLevel();
    
    const progress = ((currentXP - xpForCurrentLevel) / (xpForNextLevel - xpForCurrentLevel)) * 100;
    return Math.min(100, Math.max(0, progress));
  }

  /**
   * Save stats to Firestore
   */
  private async saveStatsToFirestore(stats: UserStats): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) {
      throw new Error('User not authenticated');
    }

    await this.errorHandler.retryOperation(
      () => setDoc(
        doc(this.firestore, `users/${user.uid}/stats/overall`),
        {
          ...stats,
          userId: user.uid,
          updatedAt: new Date()
        },
        { merge: true }
      ),
      3,
      'Save stats'
    );
  }

  /**
   * Reset stats (for testing)
   */
  async resetStats(): Promise<void> {
    const defaultStats = this.getDefaultStats();
    await this.saveStatsToFirestore(defaultStats);
    this.userStatsSubject.next(defaultStats);
    this.currentStats.set(defaultStats);
  }

  /**
   * Refresh stats from Firestore
   */
  async refreshStats(): Promise<void> {
    await this.initializeStats();
  }
}
