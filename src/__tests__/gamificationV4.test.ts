import katex from 'katex';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_DAILY_STREAK } from '../data/dailyRewards';
import {
  BOSS_RULES,
  BOUNTY_RULES,
  HKDSE_TITLES,
  SPOT_TRAP_RULES,
  TOPIC_BOSS_MAP,
  formatMissionShareCard,
  getSectionAReadiness,
} from '../data/gamification';
import { SYLLABUS_NODES } from '../data/syllabus';
import { generateSpotTrapQuestion, generateSpotTrapSet } from '../engine/spotTrapGenerator';
import { useLearningStore } from '../store/useLearningStore';

describe('Schema v4 Gamification — Features 1, 2 & 3', () => {
  beforeEach(() => {
    useLearningStore.getState().resetAllProgress();
  });

  // ── Feature 1: Tier-5 Topic Boss Battles + HP Bar ─────────────────────────

  describe('Feature 1: Tier-5 Topic Boss Battles', () => {
    it('defines a distinct bilingual Tier-5 Boss for all 8 HKDSE Foundation topics', () => {
      expect(SYLLABUS_NODES).toHaveLength(8);
      for (const node of SYLLABUS_NODES) {
        const boss = TOPIC_BOSS_MAP[node.id];
        expect(boss).toBeDefined();
        expect(boss.name.en.length).toBeGreaterThan(2);
        expect(boss.name.zh.length).toBeGreaterThan(1);
        expect(boss.epithet.en.length).toBeGreaterThan(2);
        expect(boss.epithet.zh.length).toBeGreaterThan(1);
      }
      // 4 clean hits × 25 HP = 100 HP (exact 80% Tier-5 Mastery alignment)
      expect(BOSS_RULES.ROUNDS).toBe(5);
      expect(BOSS_RULES.MAX_HP).toBe(100);
      expect(BOSS_RULES.DAMAGE_PER_CLEAN_HIT * 4).toBe(BOSS_RULES.MAX_HP);
    });

    it('drops Boss HP 100 → 75 → 50 → 25 → 0 on 4/5 clean Tier-5 solves, awards victory rewards idempotently, marks topic mastered, and unlocks boss_slayer title', () => {
      const store = useLearningStore.getState();
      store.startBossBattle('inequalities', 'mc');

      let m = useLearningStore.getState().activeMission!;
      expect(m.mode).toBe('boss_battle');
      expect(m.targetCount).toBe(5);
      expect(m.bossHp).toBe(100);
      expect(m.bossMaxHp).toBe(100);
      expect(m.bossDefeated).toBe(false);

      // Rounds 1–4: Clean independent hits -> 75, 50, 25, 0 HP
      for (let i = 0; i < 4; i++) {
        m = useLearningStore.getState().activeMission!;
        const item = m.items[m.currentIndex];
        expect(item.question.tier).toBe(5);

        const res = useLearningStore.getState().submitMissionAnswer({
          itemId: item.itemId,
          correct: true,
          studentAnswer: item.question.canonicalAnswer,
          mistakeCode: null,
        });
        expect(res.bossDamageDealt).toBe(25);
        expect(useLearningStore.getState().activeMission?.bossHp).toBe(100 - (i + 1) * 25);

        useLearningStore.getState().advanceMissionItem();
      }

      // Round 5: Miss once, then retry correctly (4/5 = 80% clean overall -> Boss remains at 0 HP!)
      m = useLearningStore.getState().activeMission!;
      const lastItem = m.items[m.currentIndex];
      useLearningStore.getState().submitMissionAnswer({
        itemId: lastItem.itemId,
        correct: false,
        studentAnswer: 'wrong',
        mistakeCode: 'INQ-01',
      });
      useLearningStore.getState().submitMissionAnswer({
        itemId: lastItem.itemId,
        correct: true,
        studentAnswer: lastItem.question.canonicalAnswer,
        mistakeCode: null,
      });

      const coinsBeforeFinish = useLearningStore.getState().studioCoins;
      const xpBeforeFinish = useLearningStore.getState().xp;

      useLearningStore.getState().advanceMissionItem();

      const after = useLearningStore.getState();
      expect(after.activeMission?.completedAt).not.toBeNull();
      expect(after.activeMission?.bossDefeated).toBe(true);
      expect(after.defeatedBossNodes).toContain('inequalities');
      expect(after.nodes.inequalities.mastered).toBe(true);
      expect(after.unlockedTitles).toContain('boss_slayer');
      expect(after.xp - xpBeforeFinish).toBe(BOSS_RULES.VICTORY_XP);
      expect(after.studioCoins - coinsBeforeFinish).toBeGreaterThanOrEqual(
        BOSS_RULES.VICTORY_COINS
      );

      // Idempotency: calling advanceMissionItem again must not duplicate victory XP/Coins
      const xpSnapshot = after.xp;
      const coinsSnapshot = after.studioCoins;
      useLearningStore.getState().advanceMissionItem();
      expect(useLearningStore.getState().xp).toBe(xpSnapshot);
      expect(useLearningStore.getState().studioCoins).toBe(coinsSnapshot);
    });
  });

  // ── Feature 2: Spot the Trap + Wordle-Style Spoiler-Free Share Card ───────

  describe('Feature 2: Spot the Trap & Wordle Share Card', () => {
    it('generates valid KaTeX Spot-the-Trap challenges with exactly 1 trap step across all 8 topics', () => {
      for (const node of SYLLABUS_NODES) {
        for (let sample = 0; sample < 3; sample++) {
          const q = generateSpotTrapQuestion(node.id);
          expect(q.nodeId).toBe(node.id);
          expect(q.steps.length).toBeGreaterThanOrEqual(3);

          const trapSteps = q.steps.filter((s) => s.isTrap);
          expect(trapSteps).toHaveLength(1);
          expect(trapSteps[0].lineNumber).toBe(q.trapLineNumber);

          // Strict KaTeX check on every step + corrected step
          for (const step of q.steps) {
            expect(() =>
              katex.renderToString(step.latex, { throwOnError: true, strict: false })
            ).not.toThrow();
          }
          expect(() =>
            katex.renderToString(q.correctedStepLatex, { throwOnError: true, strict: false })
          ).not.toThrow();
        }
      }

      const set5 = generateSpotTrapSet(SPOT_TRAP_RULES.ROUNDS_PER_SET);
      expect(set5).toHaveLength(5);
      // 5 distinct Foundation topics in a single 5-round set
      expect(new Set(set5.map((q) => q.nodeId)).size).toBe(5);
    });

    it('awards idempotent XP/Coins per caught trap and unlocks trap_detector after 5 catches', () => {
      for (let i = 1; i <= 5; i++) {
        const res = useLearningStore.getState().recordSpotTrapCatch({
          trapId: `trap-unit-${i}`,
          mistakeCode: 'IND-01',
          firstTry: true,
        });
        expect(res.xpEarned).toBe(SPOT_TRAP_RULES.PER_CATCH_XP);
        expect(res.coinsEarned).toBe(SPOT_TRAP_RULES.PER_CATCH_COINS);
      }

      // Duplicate submission of an already-caught trap must yield 0 XP & 0 Coins
      const dup = useLearningStore.getState().recordSpotTrapCatch({
        trapId: 'trap-unit-1',
        mistakeCode: 'IND-01',
        firstTry: true,
      });
      expect(dup.xpEarned).toBe(0);
      expect(dup.coinsEarned).toBe(0);

      const state = useLearningStore.getState();
      expect(state.spotTrapsCaught).toBe(5);
      expect(state.unlockedTitles).toContain('trap_detector');

      // Completing a set awards bonus once idempotently
      const setRes1 = state.completeSpotTrapSet('set-abc', 5);
      expect(setRes1.xpEarned).toBe(SPOT_TRAP_RULES.SET_COMPLETE_XP);
      expect(setRes1.coinsEarned).toBeGreaterThanOrEqual(SPOT_TRAP_RULES.SET_COMPLETE_COINS);

      const setRes2 = useLearningStore.getState().completeSpotTrapSet('set-abc', 5);
      expect(setRes2.xpEarned).toBe(0);
      expect(setRes2.coinsEarned).toBe(0);
    });

    it('formats a spoiler-free Wordle-style result card in both EN and Hong Kong 繁體中文', () => {
      const store = useLearningStore.getState();
      store.startBossBattle('quadratic_equations', 'mc');
      const m = useLearningStore.getState().activeMission!;
      const item0 = m.items[0];
      store.submitMissionAnswer({
        itemId: item0.itemId,
        correct: true,
        studentAnswer: item0.question.canonicalAnswer,
        mistakeCode: null,
      });

      const currentMission = {
        ...useLearningStore.getState().activeMission!,
        bossDefeated: true,
        bossHp: 0,
        completedAt: '2026-12-29T10:00:00.000Z',
      };

      const streakState = {
        ...DEFAULT_DAILY_STREAK,
        currentStreak: 4,
        bestDailyStreak: 4,
        lastActiveDate: '2026-12-29',
      };

      const enCard = formatMissionShareCard({
        mission: currentMission,
        dailyStreak: streakState,
        equippedTitle: 'foundation_explorer',
        language: 'en',
      });
      expect(enCard).toContain('HKDSE Math Studio');
      expect(enCard).toContain('🏆 Boss Cleared: The Phantom Root');
      expect(enCard).toContain('🟩');
      expect(enCard).toContain('4-Day Streak');
      expect(enCard).toContain('Foundation Explorer');

      const zhCard = formatMissionShareCard({
        mission: currentMission,
        dailyStreak: streakState,
        equippedTitle: 'foundation_explorer',
        language: 'zh',
      });
      expect(zhCard).toContain('🏆 擊敗守關者：幽靈零根使者');
      expect(zhCard).toContain('4日連勝');
      expect(zhCard).toContain('基礎探索者');
    });
  });

  // ── Feature 3: Wanted Trap Bounties, HKDSE Titles & Section A Readiness ───

  describe('Feature 3: Wanted Trap Bounties, HKDSE Titles & Readiness', () => {
    it('neutralizes a Wanted Trap Bounty on 3/3 hits, pays +50 Coins & +25 XP once, and unlocks bounty_hunter title', () => {
      // Seed 1 logged mistake for INQ-01
      useLearningStore.getState().startMission({
        nodeId: 'inequalities',
        tier: 2,
        targetCount: 3,
        mode: 'practice',
        questionStyle: 'mc',
      });
      const firstItem = useLearningStore.getState().activeMission!.items[0];
      useLearningStore.getState().submitMissionAnswer({
        itemId: firstItem.itemId,
        correct: false,
        studentAnswer: 'wrong',
        mistakeCode: 'INQ-01',
      });
      useLearningStore.getState().abandonActiveMission();

      // Now run a Mistake Clinic targeted review mission for INQ-01 (3 items)
      useLearningStore.getState().startMission({
        nodeId: 'inequalities',
        tier: 2,
        targetCount: 3,
        mode: 'review',
        remediationCode: 'INQ-01',
        questionStyle: 'mc',
      });

      let clearedOnThird = false;
      for (let i = 0; i < 3; i++) {
        const m = useLearningStore.getState().activeMission!;
        const it = m.items[m.currentIndex];
        const xpBefore = useLearningStore.getState().xp;
        const coinsBefore = useLearningStore.getState().studioCoins;

        const res = useLearningStore.getState().submitMissionAnswer({
          itemId: it.itemId,
          correct: true,
          studentAnswer: it.question.canonicalAnswer,
          mistakeCode: null,
        });
        expect(res.bountyHitRecorded).toBe(true);

        if (i === 2) {
          clearedOnThird = Boolean(useLearningStore.getState().trapBounties['INQ-01']?.clearedAt);
          expect(useLearningStore.getState().xp - xpBefore).toBeGreaterThanOrEqual(
            BOUNTY_RULES.REWARD_XP
          );
          expect(useLearningStore.getState().studioCoins - coinsBefore).toBeGreaterThanOrEqual(
            BOUNTY_RULES.REWARD_COINS
          );
        }

        if (i < 2) {
          useLearningStore.getState().advanceMissionItem();
        }
      }

      expect(clearedOnThird).toBe(true);
      const after = useLearningStore.getState();
      expect(after.trapBounties['INQ-01']?.hits).toBe(3);
      expect(after.unlockedTitles).toContain('bounty_hunter');

      // Equipping an unlocked title works; equipping a locked title is ignored cleanly
      after.equipTitle('boss_slayer');
      expect(useLearningStore.getState().equippedTitle).toBe('foundation_explorer');

      useLearningStore.getState().equipTitle('bounty_hunter');
      expect(useLearningStore.getState().equippedTitle).toBe('bounty_hunter');
    });

    it('computes honest evidence-based Section A Readiness stages and keeps 8 distinct titles', () => {
      expect(HKDSE_TITLES).toHaveLength(8);
      expect(
        getSectionAReadiness({ masteredNodesCount: 0, totalIndependentCorrect: 3, totalNodes: 8 })
          .id
      ).toBe('warmup');
      expect(
        getSectionAReadiness({ masteredNodesCount: 0, totalIndependentCorrect: 15, totalNodes: 8 })
          .id
      ).toBe('core_solid');
      expect(
        getSectionAReadiness({ masteredNodesCount: 2, totalIndependentCorrect: 20, totalNodes: 8 })
          .id
      ).toBe('section_a_ready');
      expect(
        getSectionAReadiness({ masteredNodesCount: 6, totalIndependentCorrect: 60, totalNodes: 8 })
          .id
      ).toBe('paper2_sharp');
    });
  });
});
