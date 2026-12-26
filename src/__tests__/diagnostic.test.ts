import { describe, expect, it } from 'vitest';
import {
  clampDiagnosticTier,
  evaluateDiagnosticSequence,
  getStartingTierForSelfRating,
  stepDiagnosticTier,
} from '../engine/diagnostic';
import {
  evaluateAdaptiveNodeUpdate,
  isNodeMastered,
} from '../engine/adaptiveRouter';
import { createInitialNodeProgress } from '../store/useLearningStore';
import type { NodeProgress, SelfRating } from '../types';

describe('Diagnostic Clamping & Adaptive Routing', () => {
  it('maps self-ratings 1, 2, 3 to starting Tiers 1, 2, 3', () => {
    expect(getStartingTierForSelfRating(1)).toBe(1);
    expect(getStartingTierForSelfRating(2)).toBe(2);
    expect(getStartingTierForSelfRating(3)).toBe(3);
  });

  it('clamps all 24 combinations of self-rating x 3-item outcomes strictly within [Tier 1, Tier 4] with max +-1 step', () => {
    const ratings: SelfRating[] = [1, 2, 3];
    const allOutcomePatterns: boolean[][] = [
      [false, false, false],
      [false, false, true],
      [false, true, false],
      [false, true, true],
      [true, false, false],
      [true, false, true],
      [true, true, false],
      [true, true, true],
    ];

    for (const rating of ratings) {
      for (const pattern of allOutcomePatterns) {
        const res = evaluateDiagnosticSequence(rating, pattern);
        expect(res.itemTiers).toHaveLength(3);
        expect(res.finalPlacement).toBeGreaterThanOrEqual(1);
        expect(res.finalPlacement).toBeLessThanOrEqual(4);

        // Verify every step transitions by at most +-1 tier and every item stays within [1, 4]
        for (let i = 0; i < res.records.length; i++) {
          const rec = res.records[i];
          expect(rec.tier).toBeGreaterThanOrEqual(1);
          expect(rec.tier).toBeLessThanOrEqual(4);
          expect(Math.abs(rec.nextTier - rec.tier)).toBeLessThanOrEqual(1);
        }
      }
    }
  });

  it('handles extreme edge cases cleanly: Confident + 3/3 stays clamped at Tier 4; Beginner + 0/3 stays clamped at Tier 1', () => {
    const topEdge = evaluateDiagnosticSequence(3, [true, true, true]);
    expect(topEdge.itemTiers).toEqual([3, 4, 4]);
    expect(topEdge.finalPlacement).toBe(4);

    const bottomEdge = evaluateDiagnosticSequence(1, [false, false, false]);
    expect(bottomEdge.itemTiers).toEqual([1, 1, 1]);
    expect(bottomEdge.finalPlacement).toBe(1);

    const beginnerPerfect = evaluateDiagnosticSequence(1, [true, true, true]);
    expect(beginnerPerfect.itemTiers).toEqual([1, 2, 3]);
    expect(beginnerPerfect.finalPlacement).toBe(4);

    const confidentAllMiss = evaluateDiagnosticSequence(3, [false, false, false]);
    expect(confidentAllMiss.itemTiers).toEqual([3, 2, 1]);
    expect(confidentAllMiss.finalPlacement).toBe(1);

    expect(clampDiagnosticTier(0)).toBe(1);
    expect(clampDiagnosticTier(5)).toBe(4);
    expect(stepDiagnosticTier(4, true)).toBe(4);
    expect(stepDiagnosticTier(1, false)).toBe(1);
  });

  it('promotes after 2 consecutive clean correct answers, pauses promotion on full reveal, and demotes after 2 consecutive misses (floored at Tier 1)', () => {
    let node: NodeProgress = {
      ...createInitialNodeProgress('indices_subject'),
      diagnosticCompleted: true,
      currentTier: 2,
    };

    // 1st clean correct -> stays Tier 2, streak = 1
    let res = evaluateAdaptiveNodeUpdate(node, true, false);
    node = res.next;
    expect(node.currentTier).toBe(2);
    expect(node.consecutiveCorrect).toBe(1);
    expect(res.transition.promotedTo).toBeNull();

    // Correct WITH full reveal -> resets streak, does NOT promote
    res = evaluateAdaptiveNodeUpdate(node, true, true);
    node = res.next;
    expect(node.currentTier).toBe(2);
    expect(node.consecutiveCorrect).toBe(0);
    expect(res.transition.promotedTo).toBeNull();

    // 2 consecutive clean correct -> promotes to Tier 3!
    node = evaluateAdaptiveNodeUpdate(node, true, false).next;
    res = evaluateAdaptiveNodeUpdate(node, true, false);
    node = res.next;
    expect(node.currentTier).toBe(3);
    expect(res.transition.promotedTo).toBe(3);

    // 2 consecutive misses -> demotes back to Tier 2
    node = evaluateAdaptiveNodeUpdate(node, false, false).next;
    res = evaluateAdaptiveNodeUpdate(node, false, false);
    node = res.next;
    expect(node.currentTier).toBe(2);
    expect(res.transition.demotedTo).toBe(2);

    // Demotion floored strictly at Tier 1
    let floorNode: NodeProgress = {
      ...createInitialNodeProgress('variations'),
      diagnosticCompleted: true,
      currentTier: 1,
    };
    floorNode = evaluateAdaptiveNodeUpdate(floorNode, false, false).next;
    const floorRes = evaluateAdaptiveNodeUpdate(floorNode, false, false);
    expect(floorRes.next.currentTier).toBe(1);
    expect(floorRes.transition.demotedTo).toBeNull();
  });

  it('enforces Tier 5 Mastery rule strictly: >= 80% accuracy across at least 5 Tier-5 questions', () => {
    expect(isNodeMastered(4, 4)).toBe(false); // 100% but only 4 questions
    expect(isNodeMastered(5, 3)).toBe(false); // 60%
    expect(isNodeMastered(5, 4)).toBe(true);  // 80% with 5 questions

    let node: NodeProgress = {
      ...createInitialNodeProgress('polynomials'),
      diagnosticCompleted: true,
      currentTier: 5,
    };
    // 4 clean correct at Tier 5 -> not mastered yet
    for (let i = 0; i < 4; i++) {
      const r = evaluateAdaptiveNodeUpdate(node, true, false);
      node = r.next;
      expect(node.mastered).toBe(false);
    }
    // 5th question missed -> 4/5 = 80% STILL achieves mastery!
    const finalRes = evaluateAdaptiveNodeUpdate(node, false, false);
    expect(finalRes.next.tier5Attempts).toBe(5);
    expect(finalRes.next.tier5Correct).toBe(4);
    expect(finalRes.next.mastered).toBe(true);
    expect(finalRes.transition.newlyMastered).toBe(true);
  });
});
