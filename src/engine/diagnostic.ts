import type {
  ClampedDiagnosticTier,
  DiagnosticRecord,
  SelfRating,
  Tier,
} from '../types';

export const DIAGNOSTIC_QUESTION_COUNT = 3;
export const DIAGNOSTIC_MIN_TIER: ClampedDiagnosticTier = 1;
export const DIAGNOSTIC_MAX_TIER: ClampedDiagnosticTier = 4;

/**
 * Maps student self-rating (1 = Beginner, 2 = Developing, 3 = Confident)
 * to the initial diagnostic question tier.
 */
export function getStartingTierForSelfRating(rating: SelfRating): ClampedDiagnosticTier {
  switch (rating) {
    case 1:
      return 1;
    case 2:
      return 2;
    case 3:
      return 3;
  }
}

/**
 * Clamps any numeric tier strictly into [Tier 1, Tier 4] for diagnostic placement.
 * Students can never skip straight to Tier 5 or Mastered from diagnostic alone.
 */
export function clampDiagnosticTier(rawTier: number): ClampedDiagnosticTier {
  if (rawTier <= DIAGNOSTIC_MIN_TIER) return DIAGNOSTIC_MIN_TIER;
  if (rawTier >= DIAGNOSTIC_MAX_TIER) return DIAGNOSTIC_MAX_TIER;
  return Math.round(rawTier) as ClampedDiagnosticTier;
}

/**
 * Steps up or down by at most 1 tier per diagnostic item and clamps within [1, 4].
 */
export function stepDiagnosticTier(
  currentTier: Tier,
  isCorrect: boolean
): ClampedDiagnosticTier {
  const delta = isCorrect ? 1 : -1;
  return clampDiagnosticTier(currentTier + delta);
}

/**
 * Evaluates a complete 3-question diagnostic sequence from self-rating + outcomes.
 * Guarantees:
 * - Each item transitions by at most ±1 tier.
 * - Every diagnostic item tier and final placement lies strictly within [Tier 1, Tier 4].
 */
export function evaluateDiagnosticSequence(
  selfRating: SelfRating,
  outcomes: boolean[]
): {
  startingTier: ClampedDiagnosticTier;
  itemTiers: ClampedDiagnosticTier[];
  finalPlacement: ClampedDiagnosticTier;
  records: DiagnosticRecord[];
} {
  const startingTier = getStartingTierForSelfRating(selfRating);
  const clampedOutcomes = outcomes.slice(0, DIAGNOSTIC_QUESTION_COUNT);

  let currentTier: ClampedDiagnosticTier = startingTier;
  const itemTiers: ClampedDiagnosticTier[] = [];
  const records: DiagnosticRecord[] = [];

  for (let idx = 0; idx < clampedOutcomes.length; idx++) {
    const correct = clampedOutcomes[idx];
    itemTiers.push(currentTier);
    const nextTier = stepDiagnosticTier(currentTier, correct);
    records.push({
      questionIndex: idx,
      tier: currentTier,
      correct,
      mistakeCode: null,
      nextTier,
    });
    currentTier = nextTier;
  }

  return {
    startingTier,
    itemTiers,
    finalPlacement: clampDiagnosticTier(currentTier),
    records,
  };
}
