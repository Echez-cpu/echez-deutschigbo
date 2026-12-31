/**
 * Core vocabulary model representing a German-Igbo word pair
 */
export interface Vocabulary {
  id: string;
  german: string;
  igbo: string;
  pronunciation: string;
  audioUrl?: string;
  exampleGerman?: string;
  exampleIgbo?: string;
  difficulty: DifficultyLevel;
  lessonId?: string;
  category?: VocabularyCategory;
  tags?: string[];
  createdAt: Date;
  updatedAt?: Date;
}

/**
 * Difficulty levels for vocabulary
 */
export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced';

/**
 * Categories for organizing vocabulary
 */
export type VocabularyCategory = 
  | 'greetings'
  | 'family'
  | 'numbers'
  | 'colors'
  | 'food'
  | 'common-phrases'
  | 'verbs'
  | 'adjectives'
  | 'time'
  | 'places';

/**
 * User's progress tracking for each vocabulary item
 * Based on spaced repetition algorithm
 */
export interface VocabularyProgress {
  id: string;
  vocabId: string;
  userId: string;
  repetitions: number;
  easeFactor: number;
  interval: number;
  nextReview: Date;
  lastReviewed: Date;
  correctStreak: number;
  totalReviews: number;
  correctReviews: number;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Filter options for vocabulary queries
 */
export interface VocabularyFilter {
  difficulty?: DifficultyLevel;
  category?: VocabularyCategory;
  lessonId?: string;
  searchQuery?: string;
  dueForReview?: boolean;
}

/**
 * Statistics for vocabulary learning
 */
export interface VocabularyStats {
  total: number;
  mastered: number;
  learning: number;
  new: number;
  dueToday: number;
}
