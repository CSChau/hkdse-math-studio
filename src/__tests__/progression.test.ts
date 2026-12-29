import { beforeEach, describe, expect, it } from 'vitest';
import {
  claimIdempotentReward,
  computeQuestionXp,
  recommendNextMission,
  XP_RULES,
} from '../data/progression';
import { DEFAULT_STUDIO_EQUIPPED } from '../data/studioCatalog';
import { useLearningStore } from '../store/useLearningStore';

describe('Short Missions, Idempotent Practice XP, Mistake Recovery & Studio Customisation', () => {
  beforeEach(() => {
    useLearningStore.getState().resetAllProgress();
  });

  it('enforces configurable XP rules cleanly (10 independent, 6 supported/retry, 0 on full reveal)', () => {
    expect(
      computeQuestionXp({
        correct: true,
        wrongAttemptsBefore: 0,
        usedHint: false,
        usedFullReveal: false,
      })
    ).toBe(XP_RULES.FIRST_ATTEMPT_CORRECT);

    expect(
      computeQuestionXp({
        correct: true,
        wrongAttemptsBefore: 1,
        usedHint: false,
        usedFullReveal: false,
      })
    ).toBe(XP_RULES.SUPPORTED_CORRECT);

    expect(
      computeQuestionXp({
        correct: true,
        wrongAttemptsBefore: 0,
        usedHint: true,
        usedFullReveal: false,
      })
    ).toBe(XP_RULES.SUPPORTED_CORRECT);

    expect(
      computeQuestionXp({
        correct: true,
        wrongAttemptsBefore: 0,
        usedHint: true,
        usedFullReveal: true,
      })
    ).toBe(0);

    expect(
      computeQuestionXp({
        correct: false,
        wrongAttemptsBefore: 0,
        usedHint: false,
        usedFullReveal: false,
      })
    ).toBe(0);
  });

  it('guarantees strict reward ledger idempotency on repeated reward claims', () => {
    const first = claimIdempotentReward({}, 'q:m1:q1', 10);
    expect(first.deltaXp).toBe(10);

    const dup = claimIdempotentReward(first.nextLedger, 'q:m1:q1', 10);
    expect(dup.deltaXp).toBe(0);
    expect(dup.nextLedger['q:m1:q1']).toBe(10);
  });

  it('runs a full 3-question mission with mistake recovery, idempotent XP, studio unlock, and no duplicate rewards', () => {
    const store = useLearningStore.getState();
    store.startMission({
      nodeId: 'coordinate_geometry',
      tier: 2,
      targetCount: 3,
      mode: 'practice',
    });

    // Q1: Wrong first attempt -> 0 XP, existing XP untouched, then correct retry -> +6 XP total!
    let mission = useLearningStore.getState().activeMission!;
    let q1 = mission.items[0];
    const q1WrongOpt = q1.question.options!.find((o) => !o.isCorrect)!;
    const q1CorrectOpt = q1.question.options!.find((o) => o.isCorrect)!;

    const miss1 = useLearningStore.getState().submitMissionAnswer({
      itemId: q1.itemId,
      selectedOptionId: q1WrongOpt.id,
      correct: false,
      mistakeCode: q1WrongOpt.mistakeCode ?? 'COO-02',
      studentAnswer: q1WrongOpt.latex,
    });
    expect(miss1.xpEarned).toBe(0);
    expect(useLearningStore.getState().xp).toBe(0);

    const retry1 = useLearningStore.getState().submitMissionAnswer({
      itemId: q1.itemId,
      selectedOptionId: q1CorrectOpt.id,
      correct: true,
      mistakeCode: null,
      studentAnswer: q1CorrectOpt.latex,
    });
    expect(retry1.xpEarned).toBe(XP_RULES.SUPPORTED_CORRECT);
    expect(useLearningStore.getState().xp).toBe(6);

    // Duplicate re-submission of already-resolved Q1 MUST issue 0 XP
    const dupRetry1 = useLearningStore.getState().submitMissionAnswer({
      itemId: q1.itemId,
      selectedOptionId: q1CorrectOpt.id,
      correct: true,
      mistakeCode: null,
      studentAnswer: q1CorrectOpt.latex,
    });
    expect(dupRetry1.duplicateBlocked).toBe(true);
    expect(dupRetry1.xpEarned).toBe(0);
    expect(useLearningStore.getState().xp).toBe(6);

    // Advance to Q2 (fresh related recovery question!) and solve independently -> +10 XP + recovery recorded!
    useLearningStore.getState().advanceMissionItem();
    mission = useLearningStore.getState().activeMission!;
    const q2 = mission.items[1];
    expect(q2.isRecoveryCheck).toBe(true);
    const q2CorrectOpt = q2.question.options!.find((o) => o.isCorrect)!;

    const res2 = useLearningStore.getState().submitMissionAnswer({
      itemId: q2.itemId,
      selectedOptionId: q2CorrectOpt.id,
      correct: true,
      mistakeCode: null,
      studentAnswer: q2CorrectOpt.latex,
    });
    expect(res2.xpEarned).toBe(XP_RULES.FIRST_ATTEMPT_CORRECT);
    expect(res2.recoveredIndependently).toBe(true);
    expect(useLearningStore.getState().xp).toBe(16);

    // Advance to Q3, ask for a hint (must NOT remove existing 16 XP!), then solve -> +6 XP
    useLearningStore.getState().advanceMissionItem();
    mission = useLearningStore.getState().activeMission!;
    const q3 = mission.items[2];
    useLearningStore.getState().markMissionHintUsed(q3.itemId, false);
    expect(useLearningStore.getState().xp).toBe(16);

    const q3CorrectOpt = q3.question.options!.find((o) => o.isCorrect)!;
    const res3 = useLearningStore.getState().submitMissionAnswer({
      itemId: q3.itemId,
      selectedOptionId: q3CorrectOpt.id,
      correct: true,
      mistakeCode: null,
      studentAnswer: q3CorrectOpt.latex,
    });
    expect(res3.xpEarned).toBe(XP_RULES.SUPPORTED_CORRECT);
    expect(useLearningStore.getState().xp).toBe(22);

    // Complete mission -> +10 XP bonus once, unlocks first_mission, first_recovery, desk_slate, poster_parabola
    useLearningStore.getState().advanceMissionItem();
    const afterDone = useLearningStore.getState();
    expect(afterDone.activeMission?.completedAt).not.toBeNull();
    expect(afterDone.xp).toBe(32); // 6 + 10 + 6 + 10
    expect(afterDone.unlockedAchievements.first_mission).toBeDefined();
    expect(afterDone.unlockedAchievements.first_recovery).toBeDefined();
    expect(afterDone.unlockedStudioIds).toContain('desk_slate');
    expect(afterDone.unlockedStudioIds).toContain('poster_parabola');

    // Skill evidence remains strictly separate from Practice XP (not mastered after 1 short mission!)
    expect(afterDone.nodes.coordinate_geometry.mastered).toBe(false);

    // Calling advanceMissionItem again after completion MUST NOT reissue the +10 XP bonus
    useLearningStore.getState().advanceMissionItem();
    expect(useLearningStore.getState().xp).toBe(32);
    expect(useLearningStore.getState().completedMissions).toHaveLength(1);
  });

  it('prevents equipping locked Studio items and allows equipping unlocked items cleanly', () => {
    const state = useLearningStore.getState();
    expect(state.equippedStudio).toEqual(DEFAULT_STUDIO_EQUIPPED);

    // Locked item cannot be equipped
    state.equipStudioItem('desk', 'desk_walnut');
    expect(useLearningStore.getState().equippedStudio.desk).toBe('desk_oak');

    // Complete 1 mission to unlock desk_slate, then equip it
    state.startMission({ nodeId: 'inequalities', tier: 1, targetCount: 3 });
    for (let i = 0; i < 3; i++) {
      const m = useLearningStore.getState().activeMission!;
      const item = m.items[m.currentIndex];
      const corr = item.question.options!.find((o) => o.isCorrect)!;
      useLearningStore.getState().submitMissionAnswer({
        itemId: item.itemId,
        selectedOptionId: corr.id,
        correct: true,
        mistakeCode: null,
        studentAnswer: corr.latex,
      });
      useLearningStore.getState().advanceMissionItem();
    }

    expect(useLearningStore.getState().unlockedStudioIds).toContain('desk_slate');
    useLearningStore.getState().equipStudioItem('desk', 'desk_slate');
    expect(useLearningStore.getState().equippedStudio.desk).toBe('desk_slate');
  });

  it('recommends a Mistake Review mission when repeated error patterns are logged', () => {
    const state = useLearningStore.getState();
    const rec = recommendNextMission(state.nodes, [
      {
        id: 'e1',
        code: 'INQ-01',
        nodeId: 'inequalities',
        tier: 1,
        timestamp: new Date().toISOString(),
        questionPromptEn: 'Solve -2x > 6',
        questionPromptZh: '解 -2x > 6',
        studentAnswer: 'x > -3',
        canonicalLatex: 'x < -3',
      },
      {
        id: 'e2',
        code: 'INQ-01',
        nodeId: 'inequalities',
        tier: 2,
        timestamp: new Date().toISOString(),
        questionPromptEn: 'Solve 5 - 3x > 11',
        questionPromptZh: '解 5 - 3x > 11',
        studentAnswer: 'x > -2',
        canonicalLatex: 'x < -2',
      },
    ]);
    expect(rec.mode).toBe('review');
    expect(rec.nodeId).toBe('inequalities');
    expect(rec.remediationCode).toBe('INQ-01');
  });
});
