import type { NodeProgress, QuestionFormat, Tier } from '../types';
import { evaluateAdaptiveNodeUpdate } from '../store/useLearningStore';

export const PROMOTION_STREAK_REQUIRED = 2;
export const DEMOTION_MISSES_REQUIRED = 2;
export const MASTERY_MIN_TIER5_QUESTIONS = 5;
export const MASTERY_MIN_TIER5_ACCURACY = 0.8;

export { evaluateAdaptiveNodeUpdate };

export function isNodeMastered(tier5Attempts: number, tier5Correct: number): boolean {
  return (
    tier5Attempts >= MASTERY_MIN_TIER5_QUESTIONS &&
    tier5Correct / tier5Attempts >= MASTERY_MIN_TIER5_ACCURACY
  );
}

export interface MasteryGateStatus {
  mastered: boolean;
  tier5Attempts: number;
  tier5Correct: number;
  accuracyPercent: number;
  questionsRemaining: number;
  eligibleForMasteryCheck: boolean;
}

export function getMasteryGateStatus(progress: NodeProgress): MasteryGateStatus {
  const accuracyPercent =
    progress.tier5Attempts > 0
      ? Math.round((progress.tier5Correct / progress.tier5Attempts) * 100)
      : 0;
  const questionsRemaining = Math.max(0, MASTERY_MIN_TIER5_QUESTIONS - progress.tier5Attempts);

  return {
    mastered: progress.mastered,
    tier5Attempts: progress.tier5Attempts,
    tier5Correct: progress.tier5Correct,
    accuracyPercent,
    questionsRemaining,
    eligibleForMasteryCheck: progress.currentTier === 5,
  };
}

/**
 * Returns Paper 2 Multiple-Choice format across all tiers and sessions.
 */
export function pickPracticeFormat(
  _tier: Tier,
  _questionNumberInSession: number,
  forcedFormat?: QuestionFormat
): QuestionFormat {
  return forcedFormat ?? 'mc';
}
