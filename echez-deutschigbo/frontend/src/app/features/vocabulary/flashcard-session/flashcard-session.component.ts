import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router, ActivatedRoute } from '@angular/router';
import { Vocabulary, ReviewConfidence, REVIEW_CONFIDENCE_LABELS, SessionSummary } from '../../../core/models';
import { VocabularyService } from '../../../core/services/vocabulary.service';
import { AudioService } from '../../../core/services/audio.service';
import { SpacedRepetitionService } from '../../../core/services/spaced-repetition.service';
import { LessonService } from '../../../core/services/lesson.service';
import { ProgressService } from '../../../core/services/progress.service';
import { UserStatsService } from '../../../core/services/user-stats.service';
import { FlashcardComponent } from '../../../shared/components/flashcard/flashcard.component';

@Component({
  selector: 'app-flashcard-session',
  standalone: true,
  imports: [CommonModule, RouterModule, FlashcardComponent],
  templateUrl: './flashcard-session.component.html',
  styleUrl: './flashcard-session.component.css'
})
export class FlashcardSessionComponent implements OnInit {
  private vocabularyService = inject(VocabularyService);
  private audioService = inject(AudioService);
  private spacedRepetitionService = inject(SpacedRepetitionService);
  private lessonService = inject(LessonService);
  private progressService = inject(ProgressService);
  private statsService = inject(UserStatsService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  // State
  vocabularyList = signal<Vocabulary[]>([]);
  currentIndex = signal(0);
  showAnswer = signal(false);
  sessionStartTime = signal<number>(Date.now());
  cardStartTime = signal<number>(Date.now());
  completedCards = signal<number>(0);
  correctAnswers = signal<number>(0);
  sessionComplete = signal(false);
  lessonId = signal<string | null>(null); // Track if this is a lesson session

  // Computed values
  currentVocabulary = computed(() => {
    const list = this.vocabularyList();
    const index = this.currentIndex();
    return list[index] || null;
  });

  progress = computed(() => {
    const total = this.vocabularyList().length;
    const current = this.currentIndex() + 1;
    return total > 0 ? Math.round((current / total) * 100) : 0;
  });

  cardsRemaining = computed(() => {
    return this.vocabularyList().length - this.currentIndex();
  });

  sessionSummary = computed<SessionSummary>(() => {
    const total = this.vocabularyList().length;
    const correct = this.correctAnswers();
    const totalTime = Date.now() - this.sessionStartTime();
    
    return {
      totalCards: total,
      correctCards: correct,
      incorrectCards: total - correct,
      accuracy: total > 0 ? Math.round((correct / total) * 100) : 0,
      totalTime: Math.floor(totalTime / 1000), // Convert to seconds
      averageTimePerCard: total > 0 ? Math.floor(totalTime / 1000 / total) : 0,
      newCardsLearned: total,
      cardsReviewed: total
    };
  });

  readonly confidenceLabels = REVIEW_CONFIDENCE_LABELS;
  readonly confidenceValues: ReviewConfidence[] = [1, 2, 3, 4, 5];
  readonly Math = Math;

  ngOnInit(): void {
    this.loadVocabulary();
  }

  private loadVocabulary(): void {
    // Check if this is a lesson-based session
    const lessonIdParam = this.route.snapshot.queryParams['lessonId'];
    
    if (lessonIdParam) {
      // Load vocabulary from specific lesson
      this.lessonId.set(lessonIdParam);
      this.lessonService.getLessonVocabulary(lessonIdParam).subscribe(vocab => {
        if (vocab.length === 0) {
          console.warn('No vocabulary found for lesson:', lessonIdParam);
          this.router.navigate(['/lessons']);
          return;
        }
        this.vocabularyList.set(this.shuffleArray(vocab));
      });
    } else {
      // Original random vocabulary logic
      const count = Number(this.route.snapshot.queryParams['count']) || 10;
      const difficulty = this.route.snapshot.queryParams['difficulty'];

      if (difficulty) {
        this.vocabularyService.getByDifficulty(difficulty as any).subscribe(vocab => {
          this.vocabularyList.set(this.shuffleArray(vocab).slice(0, count));
        });
      } else {
        this.vocabularyService.getRandomVocabulary(count).subscribe(vocab => {
          this.vocabularyList.set(vocab);
        });
      }
    }

    this.sessionStartTime.set(Date.now());
    this.cardStartTime.set(Date.now());
  }

  onShowAnswer(): void {
    console.log('🎯 FlashcardSession: Showing answer');
    this.showAnswer.set(true);
    console.log('✅ showAnswer signal value:', this.showAnswer());
  }

  onFlipCard(): void {
    this.showAnswer.update(v => !v);
  }

  async onRateCard(confidence: ReviewConfidence): Promise<void> {
    const vocab = this.currentVocabulary();
    if (!vocab) return;

    // Track if answer was correct (3 or higher = correct)
    const wasCorrect = confidence >= 3;
    if (wasCorrect) {
      this.correctAnswers.update(v => v + 1);
    }

    // Save progress to spaced repetition system
    try {
      await this.spacedRepetitionService.saveProgress(vocab.id, confidence);
    } catch (error) {
      console.error('Failed to save progress:', error);
    }

    // Move to next card
    this.nextCard();
  }

  private nextCard(): void {
    const currentIdx = this.currentIndex();
    const totalCards = this.vocabularyList().length;

    if (currentIdx + 1 < totalCards) {
      this.currentIndex.set(currentIdx + 1);
      this.showAnswer.set(false);
      this.cardStartTime.set(Date.now());
      this.completedCards.update(v => v + 1);
    } else {
      // Session complete
      this.sessionComplete.set(true);
      
      // If this was a lesson session, save progress
      const lessonId = this.lessonId();
      if (lessonId) {
        const accuracy = this.sessionSummary().accuracy;
        // Use ProgressService to complete the lesson
        this.progressService.completeLesson(lessonId, accuracy).catch(error => {
          console.error('Failed to save lesson progress:', error);
        });
        
        // Award XP for completing the session
        const xpEarned = Math.round(accuracy / 10); // 10 XP per 100% accuracy
        this.statsService.addXP(xpEarned);
        this.statsService.incrementLessonsCompleted();
        this.statsService.addWordsLearned(this.vocabularyList().length);
      }
    }
  }

  onPlayAudio(audioUrl: string): void {
    this.audioService.play(audioUrl).catch(error => {
      console.error('Failed to play audio:', error);
    });
  }

  restartSession(): void {
    this.currentIndex.set(0);
    this.showAnswer.set(false);
    this.correctAnswers.set(0);
    this.completedCards.set(0);
    this.sessionComplete.set(false);
    this.sessionStartTime.set(Date.now());
    this.cardStartTime.set(Date.now());
    this.loadVocabulary();
  }

  goToDashboard(): void {
    // If this was a lesson session, go back to lessons page
    if (this.lessonId()) {
      this.router.navigate(['/lessons']);
    } else {
      this.router.navigate(['/dashboard']);
    }
  }

  goToVocabularyList(): void {
    this.router.navigate(['/vocabulary']);
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  getConfidenceColor(confidence: ReviewConfidence): string {
    switch (confidence) {
      case 1: return '#EF4444'; // Red
      case 2: return '#F59E0B'; // Orange
      case 3: return '#10B981'; // Green
      case 4: return '#3B82F6'; // Blue
      case 5: return '#8B5CF6'; // Purple
      default: return '#6B7280';
    }
  }
}
