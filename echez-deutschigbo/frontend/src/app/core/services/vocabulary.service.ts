import { Injectable, inject } from '@angular/core';
import { Observable, of, from } from 'rxjs';
import { map, delay } from 'rxjs/operators';
import { Firestore, collection, doc, getDoc, getDocs, query, where, orderBy } from '@angular/fire/firestore';
import { Vocabulary, VocabularyFilter, VocabularyStats } from '../models';
import { MOCK_VOCABULARY, getVocabularyByDifficulty, getVocabularyByCategory, getRandomVocabulary } from './mock-vocabulary.data';

@Injectable({
  providedIn: 'root'
})
export class VocabularyService {
  private firestore = inject(Firestore);
  private useMockData = true; // Switch to false when Firebase is populated

  /**
   * Get all vocabulary items
   */
  getAllVocabulary(): Observable<Vocabulary[]> {
    if (this.useMockData) {
      return of(MOCK_VOCABULARY).pipe(delay(300)); // Simulate network delay
    }

    return from(getDocs(collection(this.firestore, 'vocabulary'))).pipe(
      map(snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vocabulary)))
    );
  }

  /**
   * Get vocabulary by ID
   */
  getVocabularyById(id: string): Observable<Vocabulary | null> {
    if (this.useMockData) {
      const vocab = MOCK_VOCABULARY.find(v => v.id === id);
      return of(vocab || null).pipe(delay(200));
    }

    return from(getDoc(doc(this.firestore, `vocabulary/${id}`))).pipe(
      map(docSnap => docSnap.exists() ? { id: docSnap.id, ...docSnap.data() } as Vocabulary : null)
    );
  }

  /**
   * Filter vocabulary based on criteria
   */
  filterVocabulary(filter: VocabularyFilter): Observable<Vocabulary[]> {
    return this.getAllVocabulary().pipe(
      map(vocabList => {
        let filtered = vocabList;

        if (filter.difficulty) {
          filtered = filtered.filter(v => v.difficulty === filter.difficulty);
        }

        if (filter.category) {
          filtered = filtered.filter(v => v.category === filter.category);
        }

        if (filter.lessonId) {
          filtered = filtered.filter(v => v.lessonId === filter.lessonId);
        }

        if (filter.searchQuery) {
          const query = filter.searchQuery.toLowerCase();
          filtered = filtered.filter(v =>
            v.german.toLowerCase().includes(query) ||
            v.igbo.toLowerCase().includes(query) ||
            v.pronunciation.toLowerCase().includes(query)
          );
        }

        return filtered;
      })
    );
  }

  /**
   * Get vocabulary by difficulty level
   */
  getByDifficulty(difficulty: 'beginner' | 'intermediate' | 'advanced'): Observable<Vocabulary[]> {
    if (this.useMockData) {
      return of(getVocabularyByDifficulty(difficulty)).pipe(delay(200));
    }

    const q = query(
      collection(this.firestore, 'vocabulary'),
      where('difficulty', '==', difficulty),
      orderBy('createdAt', 'desc')
    );

    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vocabulary)))
    );
  }

  /**
   * Get vocabulary by category
   */
  getByCategory(category: string): Observable<Vocabulary[]> {
    if (this.useMockData) {
      return of(getVocabularyByCategory(category)).pipe(delay(200));
    }

    const q = query(
      collection(this.firestore, 'vocabulary'),
      where('category', '==', category),
      orderBy('createdAt', 'desc')
    );

    return from(getDocs(q)).pipe(
      map(snapshot => snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Vocabulary)))
    );
  }

  /**
   * Get random vocabulary for quick practice
   */
  getRandomVocabulary(count: number = 10): Observable<Vocabulary[]> {
    if (this.useMockData) {
      return of(getRandomVocabulary(count)).pipe(delay(200));
    }

    return this.getAllVocabulary().pipe(
      map(vocabList => {
        const shuffled = [...vocabList].sort(() => 0.5 - Math.random());
        return shuffled.slice(0, count);
      })
    );
  }

  /**
   * Get vocabulary statistics
   */
  getVocabularyStats(): Observable<VocabularyStats> {
    return this.getAllVocabulary().pipe(
      map(vocabList => ({
        total: vocabList.length,
        mastered: 0, // TODO: Calculate from progress
        learning: 0, // TODO: Calculate from progress
        new: vocabList.length,
        dueToday: 0 // TODO: Calculate from spaced repetition
      }))
    );
  }

  /**
   * Search vocabulary
   */
  searchVocabulary(searchTerm: string): Observable<Vocabulary[]> {
    return this.filterVocabulary({ searchQuery: searchTerm });
  }

  /**
   * Toggle between mock and real data
   */
  setUseMockData(useMock: boolean): void {
    this.useMockData = useMock;
  }
}
