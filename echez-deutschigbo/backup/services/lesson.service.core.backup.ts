import { Injectable, inject } from '@angular/core';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { Lesson, Unit, LessonProgress, UserStats, LessonLevel } from '../models';
import { LESSONS, LEARNING_UNITS, getLessonById, getUnitLessons } from './lesson.data';
import { VocabularyService } from './vocabulary.service';
import { Vocabulary } from '../models';

@Injectable({ providedIn: 'root' })
export class LessonService {
  private vocabularyService = inject(VocabularyService);
  private userProgressSubject = new BehaviorSubject<LessonProgress[]>([]);
  private userStatsSubject = new BehaviorSubject<UserStats>({
    userId: 'user-001', totalXP: 0, currentStreak: 0, longestStreak: 0,
    lessonsCompleted: 0, wordsLearned: 0, totalPracticeTime: 0,
    createdAt: new Date(), updatedAt: new Date()
  });

  userProgress$ = this.userProgressSubject.asObservable();
  userStats$ = this.userStatsSubject.asObservable();

  constructor() { this.initializeProgress(); }

  private initializeProgress(): void {
    const saved = localStorage.getItem('lessonProgress');
    if (saved) {
      this.userProgressSubject.next(JSON.parse(saved));
    } else {
      const first: LessonProgress = {
        lessonId: 'lesson-001', userId: 'user-001', level: 'bronze',
        completionCount: 0, bestScore: 0, isUnlocked: true,
        createdAt: new Date(), updatedAt: new Date()
      };
      this.userProgressSubject.next([first]);
      localStorage.setItem('lessonProgress', JSON.stringify([first]));
    }
  }

  getAllUnits(): Observable<Unit[]> { return of(LEARNING_UNITS); }
  getUnitLessons(unitId: string): Observable<Lesson[]> { return of(getUnitLessons(unitId)); }
  getLesson(lessonId: string): Observable<Lesson | undefined> { return of(getLessonById(lessonId)); }

  getLessonVocabulary(lessonId: string): Observable<Vocabulary[]> {
    const lesson = getLessonById(lessonId);
    if (!lesson) return of([]);
    return this.vocabularyService.getAllVocabulary().pipe(
      map(all => all.filter(v => lesson.vocabularyIds.includes(v.id)))
    );
  }

  getLessonProgress(lessonId: string): LessonProgress | undefined {
    return this.userProgressSubject.value.find(p => p.lessonId === lessonId);
  }

  isLessonUnlocked(lessonId: string): boolean {
    const progress = this.getLessonProgress(lessonId);
    if (progress) return progress.isUnlocked;
    const lesson = getLessonById(lessonId);
    if (!lesson || !lesson.prerequisites) return true;
    return lesson.prerequisites.every(id => {
      const p = this.getLessonProgress(id);
      return p && p.completionCount > 0;
    });
  }

  completeLesson(lessonId: string, score: number): void {
    const progress = this.userProgressSubject.value;
    let existing = progress.find(p => p.lessonId === lessonId);
    
    if (existing) {
      existing.completionCount++;
      existing.bestScore = Math.max(existing.bestScore, score);
      existing.level = this.calcLevel(existing.completionCount, score);
      existing.updatedAt = new Date();
    } else {
      progress.push({
        lessonId, userId: 'user-001',
        level: this.calcLevel(1, score),
        completionCount: 1, bestScore: score,
        isUnlocked: true, createdAt: new Date(), updatedAt: new Date()
      });
    }
    
    this.unlockNext(lessonId);
    this.addXP(10);
    this.userProgressSubject.next([...progress]);
    localStorage.setItem('lessonProgress', JSON.stringify(progress));
  }

  private calcLevel(count: number, score: number): LessonLevel {
    if (count >= 3 && score >= 90) return 'gold';
    if (count >= 2 && score >= 80) return 'silver';
    return 'bronze';
  }

  private unlockNext(id: string): void {
    const next = LESSONS.find(l => l.prerequisites?.includes(id));
    if (next && !this.isLessonUnlocked(next.id)) {
      const progress = this.userProgressSubject.value;
      progress.push({
        lessonId: next.id, userId: 'user-001', level: 'bronze',
        completionCount: 0, bestScore: 0, isUnlocked: true,
        createdAt: new Date(), updatedAt: new Date()
      });
      this.userProgressSubject.next([...progress]);
    }
  }

  private addXP(xp: number): void {
    const stats = this.userStatsSubject.value;
    stats.totalXP += xp;
    stats.updatedAt = new Date();
    this.updateStreak(stats);
    this.userStatsSubject.next({...stats});
    localStorage.setItem('userStats', JSON.stringify(stats));
  }

  private updateStreak(stats: UserStats): void {
    const today = new Date(); today.setHours(0,0,0,0);
    if (!stats.lastPracticeDate) {
      stats.currentStreak = 1;
      stats.longestStreak = 1;
      stats.lastPracticeDate = today;
      return;
    }
    const last = new Date(stats.lastPracticeDate); last.setHours(0,0,0,0);
    const days = Math.floor((today.getTime() - last.getTime()) / 86400000);
    if (days === 0) return;
    if (days === 1) {
      stats.currentStreak++;
      stats.longestStreak = Math.max(stats.currentStreak, stats.longestStreak);
    } else {
      stats.currentStreak = 1;
    }
    stats.lastPracticeDate = today;
  }

  getUserStats(): Observable<UserStats> { return this.userStats$; }
}
