/**
 * Lesson Model - Duolingo-style learning structure
 */

export type LessonLevel = 'locked' | 'bronze' | 'silver' | 'gold';

export interface Lesson {
  id: string;
  title: string;
  description: string;
  order: number;
  unitId: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  vocabularyIds: string[];
  prerequisites?: string[];  // Lesson IDs that must be completed first
  estimatedTime: number;     // Minutes
  icon?: string;            // Emoji
  createdAt: Date;
}

export interface LessonProgress {
  lessonId: string;
  userId: string;
  level: LessonLevel;
  completionCount: number;   // How many times completed
  bestScore: number;         // Best accuracy percentage
  lastPracticed?: Date;
  isUnlocked: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface Unit {
  id: string;
  title: string;
  description: string;
  order: number;
  lessonIds: string[];
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  icon?: string;
  createdAt: Date;
}

export interface UserStats {
  userId: string;
  totalXP: number;
  currentStreak: number;
  longestStreak: number;
  lastPracticeDate?: Date;
  lessonsCompleted: number;
  wordsLearned: number;
  totalPracticeTime: number;  // Minutes
  createdAt: Date;
  updatedAt: Date;
}

export interface DailyGoal {
  userId: string;
  targetXP: number;      // 10, 20, 30, 50
  currentXP: number;
  date: Date;
}
