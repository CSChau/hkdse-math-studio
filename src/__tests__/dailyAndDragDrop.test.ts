import { beforeEach, describe, expect, it } from 'vitest';
import katex from 'katex';
import { SYLLABUS_NODES } from '../data/syllabus';
import {
  COIN_RULES,
  DEFAULT_DAILY_STREAK,
  evaluateDailyStreakOnActivity,
} from '../data/dailyRewards';
import { generateDragDropQuestion } from '../engine/dragDropGenerator';
import { gradeDragDropPlacement } from '../engine/grader';
import { useLearningStore } from '../store/useLearningStore';
import type { Tier } from '../types';

function assertKaTeXValid(latex: string) {
  expect(() =>
    katex.renderToString(latex, { throwOnError: true, strict: false })
  ).not.toThrow();
}

function buildValidPlacement(
  slots: NonNullable<ReturnType<typeof generateDragDropQuestion>['dragDrop']>['slots']
): Record<string, string | null> {
  const placed: Record<string, string | null> = {};
  const used = new Set<string>();
  for (const slot of slots) {
    const pickId = slot.acceptedTileIds.find((id) => !used.has(id)) ?? slot.acceptedTileIds[0];
    placed[slot.id] = pickId;
    used.add(pickId);
  }
  return placed;
}

describe('Mobile Drag-and-Drop Tile Engine (All 8 HKDSE Nodes × Tiers 1–5)', () => {
  it('generates valid, auto-gradable KaTeX tile questions across every node and tier', () => {
    const tiers: Tier[] = [1, 2, 3, 4, 5];

    for (const node of SYLLABUS_NODES) {
      for (const tier of tiers) {
        const q = generateDragDropQuestion(node.id, tier);
        expect(q.format).toBe('drag_drop');
        expect(q.dragDrop).toBeDefined();
        const spec = q.dragDrop!;
        expect(spec.slots.length).toBeGreaterThanOrEqual(2);
        expect(spec.tiles.length).toBeGreaterThanOrEqual(spec.slots.length + 2);

        // Verify every tile renders cleanly in KaTeX
        for (const tile of spec.tiles) {
          assertKaTeXValid(tile.latex);
        }
        assertKaTeXValid(q.canonicalLatex);

        // Verify canonical placement grades correct
        const validPlaced = buildValidPlacement(spec.slots);
        const goodRes = gradeDragDropPlacement(q, validPlaced);
        expect(goodRes.status).toBe('correct');

        // Verify distractor placement grades incorrect with a valid MistakeCode
        const distractor = spec.tiles.find(
          (t) => !spec.slots.some((s) => s.acceptedTileIds.includes(t.id))
        );
        if (distractor) {
          const badPlaced = { ...validPlaced, [spec.slots[0].id]: distractor.id };
          const badRes = gradeDragDropPlacement(q, badPlaced);
          expect(badRes.status).toBe('incorrect');
          expect(badRes.detectedMistakeCode).toBeTruthy();
        }
      }
    }
  });

  it('grades order-insensitive factor pairs and quadratic roots identically in either slot order', () => {
    const facQ = generateDragDropQuestion('factorization_percent', 2);
    const [s1, s2] = facQ.dragDrop!.slots;
    const [f1, f2] = s1.acceptedTileIds;
    expect(gradeDragDropPlacement(facQ, { [s1.id]: f1, [s2.id]: f2 }).status).toBe('correct');
    expect(gradeDragDropPlacement(facQ, { [s1.id]: f2, [s2.id]: f1 }).status).toBe('correct');

    const quadQ = generateDragDropQuestion('quadratic_equations', 4);
    const [q1, q2] = quadQ.dragDrop!.slots;
    const [r1, r2] = q1.acceptedTileIds;
    expect(gradeDragDropPlacement(quadQ, { [q1.id]: r1, [q2.id]: r2 }).status).toBe('correct');
    expect(gradeDragDropPlacement(quadQ, { [q1.id]: r2, [q2.id]: r1 }).status).toBe('correct');
  });
});

describe('Daily Streaks, Streak Shields, Daily DSE Blitz, Quests & Studio Coin Shop', () => {
  beforeEach(() => {
    useLearningStore.getState().resetAllProgress();
  });

  it('tracks consecutive days, Day 3 / Day 7 stamp bonuses, same-day idempotency, and Streak Shield auto-save', () => {
    // Day 1
    const d1 = evaluateDailyStreakOnActivity(DEFAULT_DAILY_STREAK, '2026-12-20');
    expect(d1.next.currentStreak).toBe(1);
    expect(d1.next.weeklyStamps).toBe(1);
    expect(d1.streakIncremented).toBe(true);

    // Same day again -> idempotent
    const d1Again = evaluateDailyStreakOnActivity(d1.next, '2026-12-20');
    expect(d1Again.streakIncremented).toBe(false);
    expect(d1Again.next.currentStreak).toBe(1);

    // Day 2 & Day 3 -> Day 3 bonus chest (+40 Coins)
    const d2 = evaluateDailyStreakOnActivity(d1.next, '2026-12-21');
    const d3 = evaluateDailyStreakOnActivity(d2.next, '2026-12-22');
    expect(d3.next.currentStreak).toBe(3);
    expect(d3.stampBonusCoins).toBe(COIN_RULES.DAY_3_STAMP_BONUS);

    // Skip 1 day (2026-12-23 missed, return 2026-12-24) -> Streak Shield saves streak!
    const dSaved = evaluateDailyStreakOnActivity(d3.next, '2026-12-24');
    expect(dSaved.shieldUsed).toBe(true);
    expect(dSaved.next.currentStreak).toBe(4);
    expect(dSaved.next.streakShields).toBe(0);

    // Advance to Day 7 stamp -> +80 Coins and +1 Shield replenished!
    const d5 = evaluateDailyStreakOnActivity(dSaved.next, '2026-12-25');
    const d6 = evaluateDailyStreakOnActivity(d5.next, '2026-12-26');
    const d7 = evaluateDailyStreakOnActivity(d6.next, '2026-12-27');
    expect(d7.next.weeklyStamps).toBe(7);
    expect(d7.stampBonusCoins).toBe(COIN_RULES.DAY_7_STAMP_BONUS);
    expect(d7.stampBonusShield).toBe(1);
    expect(d7.next.streakShields).toBe(1);
  });

  it('completes a full Daily DSE Blitz (MC + Drag & Drop + MC), claims Daily Quests idempotently, and buys HK Milk Tea in Studio Shop', () => {
    useLearningStore.getState().startDailyChallenge('2026-12-29');

    for (let i = 0; i < 3; i++) {
      const m = useLearningStore.getState().activeMission!;
      const item = m.items[m.currentIndex];
      if (i === 1) {
        expect(item.question.format).toBe('drag_drop');
        const placed = buildValidPlacement(item.question.dragDrop!.slots);
        const res = useLearningStore.getState().submitMissionAnswer({
          itemId: item.itemId,
          placedTileIds: placed,
          correct: true,
          mistakeCode: null,
          studentAnswer: item.question.canonicalLatex,
        });
        expect(res.comboCount).toBe(2);
      } else {
        expect(item.question.format).toBe('mc');
        const corr = item.question.options!.find((o) => o.isCorrect)!;
        const res = useLearningStore.getState().submitMissionAnswer({
          itemId: item.itemId,
          selectedOptionId: corr.id,
          correct: true,
          mistakeCode: null,
          studentAnswer: corr.latex,
        });
        expect(res.comboCount).toBe(i === 0 ? 1 : 3);
      }
      useLearningStore.getState().advanceMissionItem();
    }

    const afterBlitz = useLearningStore.getState();
    expect(afterBlitz.activeMission?.completedAt).not.toBeNull();
    expect(afterBlitz.dailyStreak.currentStreak).toBe(1);
    expect(afterBlitz.dailyStreak.weeklyStamps).toBe(1);
    expect(afterBlitz.dailyProgress.dailyChallengeCompleted).toBe(true);
    expect(afterBlitz.dailyProgress.independentSolvedToday).toBe(3);
    expect(afterBlitz.dailyProgress.dragDropSolvedToday).toBe(1);
    // Coins: Q1(5) + Q2(5+2) + Q3(5+5) + DailyBlitzBonus(30) = 52 Coins!
    expect(afterBlitz.studioCoins).toBe(52);

    // Claim Daily Challenge quest (+25 Coins, +15 XP) idempotently
    const claim1 = useLearningStore.getState().claimDailyQuest('daily_challenge');
    expect(claim1.claimed).toBe(true);
    expect(claim1.coinsDelta).toBe(25);
    expect(useLearningStore.getState().studioCoins).toBe(77);

    // Duplicate claim MUST be blocked
    const claimDup = useLearningStore.getState().claimDailyQuest('daily_challenge');
    expect(claimDup.claimed).toBe(false);
    expect(useLearningStore.getState().studioCoins).toBe(77);

    // Purchase HK Iced Milk Tea (40 Coins) from Studio Coin Shop
    const bought = useLearningStore.getState().purchaseStudioItem('comp_milktea');
    expect(bought).toBe(true);
    expect(useLearningStore.getState().studioCoins).toBe(37);
    expect(useLearningStore.getState().equippedStudio.companion).toBe('comp_milktea');
    expect(useLearningStore.getState().purchasedStudioIds).toContain('comp_milktea');
  });
});
