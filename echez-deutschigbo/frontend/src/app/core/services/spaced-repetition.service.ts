import { Injectable, inject } from '@angular/core';
import { Observable, of, from } from 'rxjs';
import { map } from 'rxjs/operators';
import { Firestore, doc, setDoc, getDoc, collection, query, where, getDocs } from '@angular/fire/firestore';
import { AuthService } from '../../core/auth/auth.service';
import { VocabularyProgress, ReviewConfidence } from '../models';

/**
 * Spaced Repetition Service using SM-2 Algorithm
 * (SuperMemo 2 - Simple and effective spaced repetition)
 */
@Injectable({
  providedIn: 'root'
})
export class SpacedRepetitionService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);

  /**
   * Calculate next review based on SM-2 algorithm
   * @param progress Current vocabulary progress
   * @param quality Review quality (1-5): 1=Again, 2=Hard, 3=Good, 4=Easy, 5=Perfect
   * @returns Updated progress with new schedule
   */
  calculateNextReview(progress: VocabularyProgress, quality: ReviewConfidence): VocabularyProgress {
    const now = new Date();
    let { repetitions, easeFactor, interval } = progress;

    // SM-2 Algorithm Implementation
    if (quality >= 3) {
      // Correct answer
      if (repetitions === 0) {
        interval = 1; // 1 day
      } else if (repetitions === 1) {
        interval = 6; // 6 days
      } else {
        interval = Math.round(interval * easeFactor);
      }
      repetitions++;
    } else {
      // Incorrect answer - reset
      repetitions = 0;
      interval = 1;
    }

    // Update ease factor
    easeFactor = easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02));
    easeFactor = Math.max(1.3, easeFactor); // Minimum ease factor

    // Calculate next review date
    const nextReview = new Date(now.getTime() + interval * 24 * 60 * 60 * 1000);

    // Update streak
    const correctStreak = quality >= 3 ? progress.correctStreak + 1 : 0;

    return {
      ...progress,
      repetitions,
      easeFactor,
      interval,
      nextReview,
      lastReviewed: now,
      correctStreak,
      totalReviews: progress.totalReviews + 1,
      correctReviews: progress.correctReviews + (quality >= 3 ? 1 : 0),
      updatedAt: now
    };
  }

  /**
   * Initialize progress for new vocabulary
   */
  initializeProgress(vocabId: string, userId: string): VocabularyProgress {
    const now = new Date();
    return {
      id: `${userId}_${vocabId}`,
      vocabId,
      userId,
      repetitions: 0,
      easeFactor: 2.5, // Default ease factor
      interval: 0,
      nextReview: now,
      lastReviewed: now,
      correctStreak: 0,
      totalReviews: 0,
      correctReviews: 0,
      createdAt: now,
      updatedAt: now
    };
  }

  /**
   * Save vocabulary progress
   */
  async saveProgress(vocabId: string, quality: ReviewConfidence): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) {
      throw new Error('User must be authenticated');
    }

    try {
      // Get existing progress or create new
      const progressRef = doc(this.firestore, `users/${user.uid}/vocabulary-progress/${vocabId}`);
      const progressSnap = await getDoc(progressRef);

      let progress: VocabularyProgress;
      if (progressSnap.exists()) {
        progress = progressSnap.data() as VocabularyProgress;
      } else {
        progress = this.initializeProgress(vocabId, user.uid);
      }

      // Calculate next review
      const updatedProgress = this.calculateNextReview(progress, quality);

      // Save to Firestore
      await setDoc(progressRef, updatedProgress);
    } catch (error) {
      console.error('Failed to save progress:', error);
      throw error;
    }
  }

  /**
   * Get progress for specific vocabulary
   */
  getProgress(vocabId: string): Observable<VocabularyProgress | null> {
    const user = this.authService.currentUser();
    if (!user) {
      return of(null);
    }

    return from(
      getDoc(doc(this.firestore, `users/${user.uid}/vocabulary-progress/${vocabId}`))
    ).pipe(
      map(docSnap => docSnap.exists() ? docSnap.data() as VocabularyProgress : null)
    );
  }

  /**
   * Get all user's vocabulary progress
   */
  getAllProgress(): Observable<VocabularyProgress[]> {
    const user = this.authService.currentUser();
    if (!user) {
      return of([]);
    }

    return from(
      getDocs(collection(this.firestore, `users/${user.uid}/vocabulary-progress`))
    ).pipe(
      map(snapshot => snapshot.docs.map(doc => doc.data() as VocabularyProgress))
    );
  }

  /**
   * Get vocabulary due for review
   */
  getDueVocabulary(): Observable<VocabularyProgress[]> {
    const user = this.authService.currentUser();
    if (!user) {
      return of([]);
    }

    const now = new Date();
    const q = query(
      collection(this.firestore, `users/${user.uid}/vocabulary-progress`),
      where('nextReview', '<=', now)
    );

    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => doc.data() as VocabularyProgress))
    );
  }

  /**
   * Reset progress for vocabulary (start over)
   */
  async resetProgress(vocabId: string): Promise<void> {
    const user = this.authService.currentUser();
    if (!user) return;

    const progress = this.initializeProgress(vocabId, user.uid);
    await setDoc(
      doc(this.firestore, `users/${user.uid}/vocabulary-progress/${vocabId}`),
      progress
    );
  }

  /**
   * Get review statistics
   */
  getReviewStats(): Observable<{ total: number; due: number; mastered: number }> {
    return this.getAllProgress().pipe(
      map(progressList => {
        const now = new Date();
        const due = progressList.filter(p => p.nextReview <= now).length;
        const mastered = progressList.filter(p => p.correctStreak >= 5).length;
        
        return {
          total: progressList.length,
          due,
          mastered
        };
      })
    );
  }
}
