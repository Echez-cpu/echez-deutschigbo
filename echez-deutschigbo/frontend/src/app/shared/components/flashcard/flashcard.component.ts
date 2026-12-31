import { Component, Input, Output, EventEmitter, signal, inject, effect, OnChanges, SimpleChanges } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Vocabulary } from '../../../core/models';
import { AudioService } from '../../../core/services/audio.service';

@Component({
  selector: 'app-flashcard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './flashcard.component.html',
  styleUrl: './flashcard.component.css'
})
export class FlashcardComponent implements OnChanges {
  @Input({ required: true }) vocabulary!: Vocabulary;
  @Input() set showAnswer(value: boolean) {
    console.log('🔄 FlashcardComponent: showAnswer input changed to:', value);
    this._showAnswer.set(value);
  }
  get showAnswer(): boolean {
    return this._showAnswer();
  }
  @Input() mode: 'learn' | 'review' | 'preview' = 'learn';
  
  @Output() flip = new EventEmitter<void>();
  @Output() playAudio = new EventEmitter<string>();

  private audioService = inject(AudioService);

  protected _showAnswer = signal(false);
  isFlipped = signal(false);
  showExample = signal(false);
  isPlayingAudio = signal(false);

  ngOnChanges(changes: SimpleChanges): void {
    // Reset flip state when vocabulary changes (new card loaded)
    if (changes['vocabulary'] && !changes['vocabulary'].firstChange) {
      console.log('🔄 FlashcardComponent: New vocabulary loaded, resetting flip state');
      this.isFlipped.set(false);
      this.showExample.set(false);
    }
  }

  onFlip(): void {
    this.isFlipped.update(v => !v);
    this.flip.emit();
  }

  async onPlayAudio(language: 'german' | 'igbo' = 'igbo'): Promise<void> {
    try {
      this.isPlayingAudio.set(true);
      await this.audioService.playVocabulary(this.vocabulary, language);
    } catch (error) {
      console.error('Audio playback failed:', error);
    } finally {
      this.isPlayingAudio.set(false);
    }
  }

  toggleExample(): void {
    this.showExample.update(v => !v);
  }

  getDifficultyColor(): string {
    switch (this.vocabulary.difficulty) {
      case 'beginner':
        return 'var(--color-success)';
      case 'intermediate':
        return 'var(--color-warning)';
      case 'advanced':
        return 'var(--color-error)';
      default:
        return 'var(--color-primary)';
    }
  }

  getDifficultyLabel(): string {
    return this.vocabulary.difficulty.charAt(0).toUpperCase() + 
           this.vocabulary.difficulty.slice(1);
  }
}
