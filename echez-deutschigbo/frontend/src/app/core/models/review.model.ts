/**
 * Review session model for tracking flashcard study sessions
 */
export interface ReviewSession {
  id: string;
  userId: string;
  vocabularyIds: string[];
  startedAt: Date;
  completedAt?: Date;
  totalCards: number;
  correctAnswers: number;
  incorrectAnswers: number;
  skippedCards: number;
  averageTimePerCard: number;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
  lessonId?: string;
}

/**
 * Individual card review result
 */
export interface ReviewResult {
  vocabId: string;
  wasCorrect: boolean;
  timeSpent: number;
  confidence: ReviewConfidence;
  reviewedAt: Date;
}

/**
 * Confidence rating for spaced repetition
 * 1 = Again (complete failure)
 * 2 = Hard (difficult to recall)
 * 3 = Good (recalled with effort)
 * 4 = Easy (recalled easily)
 * 5 = Perfect (instant recall)
 */
export type ReviewConfidence = 1 | 2 | 3 | 4 | 5;

/**
 * Button labels for review confidence
 */
export const REVIEW_CONFIDENCE_LABELS: Record<ReviewConfidence, string> = {
  1: 'Again',
  2: 'Hard',
  3: 'Good',
  4: 'Easy',
  5: 'Perfect'
};

/**
 * Card state during review
 */
export interface CardState {
  vocabulary: any; // Will reference Vocabulary interface
  isFlipped: boolean;
  showHint: boolean;
  startTime: number;
}

/**
 * Session summary statistics
 */
export interface SessionSummary {
  totalCards: number;
  correctCards: number;
  incorrectCards: number;
  accuracy: number;
  totalTime: number;
  averageTimePerCard: number;
  newCardsLearned: number;
  cardsReviewed: number;
}
