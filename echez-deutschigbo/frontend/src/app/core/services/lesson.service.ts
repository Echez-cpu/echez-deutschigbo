import { Injectable, inject } from '@angular/core';
import { Observable, of } from 'rxjs';
import { map } from 'rxjs/operators';
import { Lesson, Unit, Vocabulary } from '../models';
import { LESSONS, LEARNING_UNITS, getLessonById, getUnitLessons } from './lesson.data';
import { VocabularyService } from './vocabulary.service';
import { ProgressService } from './progress.service';

/**
 * LessonService - Manages lesson data and content
 * 
 * Responsibilities:
 * - Fetch lesson data (units, lessons, content)
 * - Provide lesson vocabulary
 * - Handle mock data vs Firestore
 * 
 * NOTE: Progress tracking moved to ProgressService
 * NOTE: User stats moved to UserStatsService
 */
@Injectable({ providedIn: 'root' })
export class LessonService {
  private vocabularyService = inject(VocabularyService);
  private progressService = inject(ProgressService);
  
  // Use mock data for now (can be switched to Firestore later)
  private useMockData = true;

  /**
   * Get all learning units
   */
  getAllUnits(): Observable<Unit[]> {
    return of(LEARNING_UNITS);
  }

  /**
   * Get lessons for a specific unit
   */
  getUnitLessons(unitId: string): Observable<Lesson[]> {
    return of(getUnitLessons(unitId));
  }

  /**
   * Get a single lesson by ID
   */
  getLesson(lessonId: string): Observable<Lesson | undefined> {
    return of(getLessonById(lessonId));
  }

  /**
   * Get vocabulary items for a lesson
   */
  getLessonVocabulary(lessonId: string): Observable<Vocabulary[]> {
    const lesson = getLessonById(lessonId);
    if (!lesson) return of([]);
    
    return this.vocabularyService.getAllVocabulary().pipe(
      map(allVocab => allVocab.filter(v => lesson.vocabularyIds.includes(v.id)))
    );
  }

  /**
   * Get all available lessons (flat list)
   */
  getAllLessons(): Observable<Lesson[]> {
    return of(LESSONS);
  }

  /**
   * Check if a lesson is unlocked (delegates to ProgressService)
   */
  isLessonUnlocked(lessonId: string): boolean {
    const lesson = getLessonById(lessonId);
    return this.progressService.isLessonUnlocked(
      lessonId, 
      lesson?.prerequisites
    );
  }

  /**
   * Get the next lesson in sequence
   */
  getNextLesson(currentLessonId: string): Observable<Lesson | undefined> {
    const currentIndex = LESSONS.findIndex(l => l.id === currentLessonId);
    if (currentIndex === -1 || currentIndex >= LESSONS.length - 1) {
      return of(undefined);
    }
    return of(LESSONS[currentIndex + 1]);
  }

  /**
   * Get the previous lesson in sequence
   */
  getPreviousLesson(currentLessonId: string): Observable<Lesson | undefined> {
    const currentIndex = LESSONS.findIndex(l => l.id === currentLessonId);
    if (currentIndex <= 0) {
      return of(undefined);
    }
    return of(LESSONS[currentIndex - 1]);
  }

  /**
   * Get lessons by difficulty level
   */
  getLessonsByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): Observable<Lesson[]> {
    return of(LESSONS.filter(l => l.difficulty === difficulty));
  }

  /**
   * Search lessons by title or description
   */
  searchLessons(query: string): Observable<Lesson[]> {
    const lowerQuery = query.toLowerCase();
    return of(
      LESSONS.filter(l => 
        l.title.toLowerCase().includes(lowerQuery) ||
        l.description.toLowerCase().includes(lowerQuery)
      )
    );
  }

  /**
   * Toggle between mock and real data
   */
  setUseMockData(useMock: boolean): void {
    this.useMockData = useMock;
  }
}

