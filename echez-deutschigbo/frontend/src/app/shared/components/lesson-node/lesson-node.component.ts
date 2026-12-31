import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Lesson, LessonProgress } from '../../../core/models';

@Component({
  selector: 'app-lesson-node',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lesson-node.component.html',
  styleUrl: './lesson-node.component.css'
})
export class LessonNodeComponent {
  @Input() lesson!: Lesson;
  @Input() progress?: LessonProgress;
  @Input() unlocked: boolean = false;
  @Input() position: 'left' | 'center' | 'right' = 'center';
  @Output() lessonClick = new EventEmitter<Lesson>();

  handleClick(): void {
    if (this.unlocked) {
      this.lessonClick.emit(this.lesson);
    }
  }

  getNodeStateClass(): string {
    if (!this.unlocked) return 'locked';
    if (!this.progress || this.progress.completionCount === 0) return 'available';
    if (this.progress.completionCount === 1) return 'bronze';
    if (this.progress.completionCount === 2) return 'silver';
    if (this.progress.completionCount >= 3 && this.progress.bestScore >= 95) return 'legendary';
    if (this.progress.completionCount >= 3) return 'gold';
    return 'available';
  }

  getCrownIcon(): string {
    if (!this.progress) return '';
    const state = this.getNodeStateClass();
    if (state === 'bronze') return '👑';
    if (state === 'silver') return '👑👑';
    if (state === 'legendary') return '✨👑✨';
    if (state === 'gold') return '👑👑👑';
    return '';
  }

  showCrown(): boolean {
    return this.progress !== undefined && this.progress.completionCount > 0;
  }
}
