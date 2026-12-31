import { Injectable, inject } from '@angular/core';
import { Firestore, collection, doc, getDoc, getDocs, query, where, orderBy } from '@angular/fire/firestore';
import { Observable, from, map } from 'rxjs';

export interface Lesson {
  id: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  order: number;
  title: string;
  titleIgbo: string;
  description: string;
  estimatedTime: number;
  isPremium: boolean;
  sections: any[];
  vocabulary: string[];
  nextLesson: string | null;
  previousLesson: string | null;
}

@Injectable({
  providedIn: 'root'
})
export class LessonService {
  private firestore = inject(Firestore);

  getLessonById(lessonId: string): Observable<Lesson | null> {
    return from(
      getDoc(doc(this.firestore, `lessons/${lessonId}`))
    ).pipe(
      map(docSnap => {
        if (docSnap.exists()) {
          return { id: docSnap.id, ...docSnap.data() } as Lesson;
        }
        return null;
      })
    );
  }

  getLessonsByLevel(level: string): Observable<Lesson[]> {
    const q = query(
      collection(this.firestore, 'lessons'),
      where('level', '==', level),
      orderBy('order', 'asc')
    );

    return from(getDocs(q)).pipe(
      map(snapshot =>
        snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson))
      )
    );
  }

  getAllLessons(): Observable<Lesson[]> {
    return from(getDocs(collection(this.firestore, 'lessons'))).pipe(
      map(snapshot =>
        snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lesson))
      )
    );
  }
}
