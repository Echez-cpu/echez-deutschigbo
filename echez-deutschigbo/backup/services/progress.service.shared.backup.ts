import { Injectable, inject } from '@angular/core';
import { Firestore, doc, setDoc, getDoc, collection, query, where, getDocs } from '@angular/fire/firestore';
import { AuthService } from '../../core/auth/auth.service';
import { Observable, from, map } from 'rxjs';

export interface LessonProgress {
  lessonId: string;
  userId: string;
  completed: boolean;
  score: number;
  timeSpent: number;
  lastAccessed: Date;
  completedAt?: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ProgressService {
  private firestore = inject(Firestore);
  private authService = inject(AuthService);

  async saveProgress(lessonId: string, progress: Partial<LessonProgress>) {
    const user = this.authService.currentUser();
    if (!user) return;

    const progressData: LessonProgress = {
      lessonId,
      userId: user.uid,
      completed: progress.completed || false,
      score: progress.score || 0,
      timeSpent: progress.timeSpent || 0,
      lastAccessed: new Date(),
      ...(progress.completed && { completedAt: new Date() })
    };

    await setDoc(
      doc(this.firestore, `users/${user.uid}/progress/${lessonId}`),
      progressData,
      { merge: true }
    );
  }

  getProgress(lessonId: string): Observable<LessonProgress | null> {
    const user = this.authService.currentUser();
    if (!user) return from([null]);

    return from(
      getDoc(doc(this.firestore, `users/${user.uid}/progress/${lessonId}`))
    ).pipe(
      map(docSnap => {
        if (docSnap.exists()) {
          return docSnap.data() as LessonProgress;
        }
        return null;
      })
    );
  }

  getAllProgress(): Observable<LessonProgress[]> {
    const user = this.authService.currentUser();
    if (!user) return from([[]]);

    return from(
      getDocs(collection(this.firestore, `users/${user.uid}/progress`))
    ).pipe(
      map(snapshot =>
        snapshot.docs.map(doc => doc.data() as LessonProgress)
      )
    );
  }

  getCompletionPercentage(): Observable<number> {
    return this.getAllProgress().pipe(
      map(progressList => {
        if (progressList.length === 0) return 0;
        const completed = progressList.filter(p => p.completed).length;
        return Math.round((completed / progressList.length) * 100);
      })
    );
  }
}
