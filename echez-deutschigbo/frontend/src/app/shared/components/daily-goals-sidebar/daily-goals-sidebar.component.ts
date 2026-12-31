import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { UserStats } from '../../../core/models';

export interface DailyGoalData {
  targetXP: number;
  currentXP: number;
}

@Component({
  selector: 'app-daily-goals-sidebar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './daily-goals-sidebar.component.html',
  styleUrl: './daily-goals-sidebar.component.css'
})
export class DailyGoalsSidebarComponent {
  @Input() userStats: UserStats | null = null;
  @Input() dailyGoalData: DailyGoalData = { targetXP: 20, currentXP: 0 };
  @Output() goalChanged = new EventEmitter<number>();

  showGoalSelector = false;
  goalOptions = [10, 20, 30, 50];

  selectGoal(xp: number): void {
    this.goalChanged.emit(xp);
    this.showGoalSelector = false;
  }

  getProgressPercentage(): number {
    if (!this.dailyGoalData.targetXP) return 0;
    return Math.min((this.dailyGoalData.currentXP / this.dailyGoalData.targetXP) * 100, 100);
  }

  getProgressDashOffset(): number {
    const circumference = 339.292; // 2 * π * 54
    const progress = this.getProgressPercentage() / 100;
    return circumference - (progress * circumference);
  }

  getMotivationalMessage(): string {
    const progress = this.getProgressPercentage() / 100;
    if (progress >= 1) return '🎉 Goal completed! Amazing!';
    if (progress >= 0.75) return '🔥 Almost there! Keep going!';
    if (progress >= 0.5) return '💪 Halfway done! You got this!';
    if (progress >= 0.25) return '🚀 Great start! Keep it up!';
    return '📚 Start learning to reach your goal!';
  }

  getLessonsUntilLeaderboard(): number {
    // Calculate based on total completed lessons
    const lessonsCompleted = this.userStats?.lessonsCompleted || 0;
    const requiredLessons = 10;
    return Math.max(0, requiredLessons - lessonsCompleted);
  }

  isLeaderboardUnlocked(): boolean {
    return this.getLessonsUntilLeaderboard() === 0;
  }
}
