import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { LessonService } from '../../../core/services/lesson.service';
import { ProgressService } from '../../../core/services/progress.service';
import { AudioService } from '../../../core/services/audio.service';
import { Lesson, Vocabulary, LessonProgress } from '../../../core/models';

@Component({
  selector: 'app-lesson-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './lesson-detail.component.html',
  styleUrl: './lesson-detail.component.css'
})
export class LessonDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private lessonService = inject(LessonService);
  private progressService = inject(ProgressService);
  private audioService = inject(AudioService);

  lesson: Lesson | null = null;
  vocabulary: Vocabulary[] = [];
  progress: LessonProgress | undefined;
  isUnlocked: boolean = false;
  isLoading: boolean = true;

  ngOnInit(): void {
    this.route.params.subscribe(params => {
      const lessonId = params['id'];
      this.loadLesson(lessonId);
    });
  }

  private loadLesson(lessonId: string): void {
    this.isLoading = true;

    // Get lesson
    this.lessonService.getLesson(lessonId).subscribe(lesson => {
      if (!lesson) {
        this.router.navigate(['/lessons']);
        return;
      }

      this.lesson = lesson;
      this.isUnlocked = this.lessonService.isLessonUnlocked(lessonId);
      this.progress = this.progressService.getLessonProgress(lessonId);

      // Get vocabulary
      this.lessonService.getLessonVocabulary(lessonId).subscribe(vocab => {
        this.vocabulary = vocab;
        this.isLoading = false;
      });
    });
  }

  startPractice(): void {
    if (this.lesson && this.isUnlocked) {
      // Navigate to flashcard session with lesson ID
      this.router.navigate(['/flashcards'], {
        queryParams: { lessonId: this.lesson.id }
      });
    }
  }

  playAudio(vocabulary: Vocabulary, language: 'de' | 'ig'): void {
    const lang = language === 'de' ? 'german' : 'igbo';
    this.audioService.playVocabulary(vocabulary, lang);
  }

  getLevelIcon(level: string): string {
    switch(level) {
      case 'gold': return '🟡';
      case 'silver': return '🔶';
      case 'bronze': return '🔵';
      default: return '⚪';
    }
  }

  getLevelText(): string {
    if (!this.progress || this.progress.completionCount === 0) {
      return 'Not started';
    }
    return `Completed ${this.progress.completionCount}x - ${this.progress.level} level`;
  }

  getProgressPercentage(): number {
    if (!this.progress) return 0;
    // 3 completions = 100%
    return Math.min((this.progress.completionCount / 3) * 100, 100);
  }

  getDifficultyClass(): string {
    if (!this.lesson) return '';
    return `difficulty-${this.lesson.difficulty}`;
  }
}
