import type {
  BilingualText,
  DailyProgressState,
  DailyQuestId,
  DailyStreakState,
  SkillNodeId,
} from '../types';
import { SYLLABUS_NODES } from './syllabus';

/**
 * Configurable Studio Coin & Combo Rules.
 * Studio Coins unlock cosmetic Studio items & Streak Shields—never bypass math mastery.
 */
export const COIN_RULES = {
  FIRST_ATTEMPT_CORRECT: 5,
  SUPPORTED_CORRECT: 3,
  COMBO_2_BONUS: 2,
  COMBO_3_BONUS: 5,
  COMBO_5_BONUS: 10,
  MISSION_COMPLETE: 15,
  DAILY_CHALLENGE_COMPLETE: 30,
  DAY_3_STAMP_BONUS: 40,
  DAY_7_STAMP_BONUS: 80,
  STREAK_SHIELD_PRICE: 50,
  MAX_STREAK_SHIELDS: 2,
} as const;

export const DEFAULT_DAILY_STREAK: DailyStreakState = {
  currentStreak: 0,
  bestDailyStreak: 0,
  lastActiveDateKey: null,
  weeklyStamps: 0,
  lastStampDateKey: null,
  streakShields: 1, // 1 complimentary Streak Shield for busy exam/CCA days
  lastShieldSavedDateKey: null,
};

/**
 * Returns the current calendar date string (YYYY-MM-DD) in Hong Kong Time (UTC+8).
 */
export function getHkDateKey(date: Date = new Date()): string {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Hong_Kong',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date);
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // Fallback to fixed UTC+8 offset if Intl timezone data is unavailable
  }
  const hkMs = date.getTime() + 8 * 60 * 60 * 1000;
  return new Date(hkMs).toISOString().slice(0, 10);
}

/**
 * Exact calendar day difference (toKey - fromKey) for YYYY-MM-DD strings.
 */
export function diffCalendarDays(fromKey: string, toKey: string): number {
  const [fy, fm, fd] = fromKey.split('-').map(Number);
  const [ty, tm, td] = toKey.split('-').map(Number);
  const fromUtc = Date.UTC(fy, (fm || 1) - 1, fd || 1);
  const toUtc = Date.UTC(ty, (tm || 1) - 1, td || 1);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function createFreshDailyProgress(dateKey: string = getHkDateKey()): DailyProgressState {
  return {
    dateKey,
    missionsCompletedToday: 0,
    dailyChallengeCompleted: false,
    independentSolvedToday: 0,
    dragDropSolvedToday: 0,
    reviewSolvedToday: 0,
    claimedQuestIds: [],
  };
}

export function ensureTodayProgress(
  existing: DailyProgressState | undefined,
  todayKey: string = getHkDateKey()
): DailyProgressState {
  if (!existing || existing.dateKey !== todayKey) {
    return createFreshDailyProgress(todayKey);
  }
  return existing;
}

export interface DailyQuestDefinition {
  id: DailyQuestId;
  title: BilingualText;
  description: BilingualText;
  rewardCoins: number;
  rewardXp: number;
  target: number;
  getCurrent: (daily: DailyProgressState) => number;
}

export const DAILY_QUESTS: DailyQuestDefinition[] = [
  {
    id: 'daily_challenge',
    title: { en: 'Daily DSE Blitz', zh: '每日 DSE 挑戰' },
    description: {
      en: "Complete today's 3-question Daily DSE Blitz.",
      zh: '完成今日的 3 題「每日 DSE 挑戰」。',
    },
    rewardCoins: 25,
    rewardXp: 15,
    target: 1,
    getCurrent: (d) => (d.dailyChallengeCompleted ? 1 : 0),
  },
  {
    id: 'independent_three',
    title: { en: '3 Independent Solves', zh: '3 題獨立解題' },
    description: {
      en: 'Solve 3 questions independently on your first try today.',
      zh: '今日首次嘗試即獨立答對 3 題。',
    },
    rewardCoins: 20,
    rewardXp: 10,
    target: 3,
    getCurrent: (d) => Math.min(3, d.independentSolvedToday),
  },
  {
    id: 'tile_or_clinic',
    title: { en: 'Hands-On Builder or Clinic', zh: '拖拉拼題／錯題實戰' },
    description: {
      en: 'Solve 2 Drag & Drop tile builders or Mistake Review items today.',
      zh: '今日完成 2 題「拖拉拼題」或「錯題診所重溫」。',
    },
    rewardCoins: 25,
    rewardXp: 15,
    target: 2,
    getCurrent: (d) => Math.min(2, d.dragDropSolvedToday + d.reviewSolvedToday),
  },
];

export const DAILY_QUEST_MAP: Record<DailyQuestId, DailyQuestDefinition> = DAILY_QUESTS.reduce(
  (acc, q) => {
    acc[q.id] = q;
    return acc;
  },
  {} as Record<DailyQuestId, DailyQuestDefinition>
);

export function computeComboCoinBonus(comboCount: number): number {
  if (comboCount >= 5) return COIN_RULES.COMBO_5_BONUS;
  if (comboCount >= 3) return COIN_RULES.COMBO_3_BONUS;
  if (comboCount === 2) return COIN_RULES.COMBO_2_BONUS;
  return 0;
}

/**
 * Pure daily streak & 7-day check-in stamp evaluator.
 * - Idempotent within the same Hong Kong calendar day.
 * - Automatically spends 1 Streak Shield if the student missed exactly 1 day.
 * - Grants Day 3 (+40 Coins) and Day 7 (+80 Coins + 1 Streak Shield) stamp chests.
 */
export function evaluateDailyStreakOnActivity(
  prev: DailyStreakState,
  todayKey: string
): {
  next: DailyStreakState;
  streakIncremented: boolean;
  shieldUsed: boolean;
  stampDayAwarded: number | null;
  stampBonusCoins: number;
  stampBonusShield: number;
} {
  if (prev.lastActiveDateKey === todayKey) {
    return {
      next: prev,
      streakIncremented: false,
      shieldUsed: false,
      stampDayAwarded: null,
      stampBonusCoins: 0,
      stampBonusShield: 0,
    };
  }

  let nextStreak = 1;
  let shieldUsed = false;
  let nextShields = prev.streakShields;
  let lastShieldSavedDateKey = prev.lastShieldSavedDateKey;

  if (prev.lastActiveDateKey) {
    const gap = diffCalendarDays(prev.lastActiveDateKey, todayKey);
    if (gap === 1) {
      nextStreak = prev.currentStreak + 1;
    } else if (gap === 2 && prev.currentStreak > 0 && prev.streakShields > 0) {
      // Friendly Streak Shield automatically saves the streak!
      nextStreak = prev.currentStreak + 1;
      nextShields = Math.max(0, prev.streakShields - 1);
      shieldUsed = true;
      lastShieldSavedDateKey = todayKey;
    } else if (gap <= 0) {
      // Clock moved backward — keep streak safely untouched
      nextStreak = Math.max(1, prev.currentStreak);
    } else {
      nextStreak = 1;
    }
  }

  const nextBest = Math.max(prev.bestDailyStreak, nextStreak);

  // Weekly 7-day stamp track (1..7, cycles cleanly after 7)
  const nextWeeklyStamps = prev.weeklyStamps >= 7 ? 1 : prev.weeklyStamps + 1;
  let stampBonusCoins = 0;
  let stampBonusShield = 0;

  if (nextWeeklyStamps === 3) {
    stampBonusCoins = COIN_RULES.DAY_3_STAMP_BONUS;
  } else if (nextWeeklyStamps === 7) {
    stampBonusCoins = COIN_RULES.DAY_7_STAMP_BONUS;
    stampBonusShield = 1;
    nextShields = Math.min(COIN_RULES.MAX_STREAK_SHIELDS, nextShields + 1);
  }

  return {
    next: {
      currentStreak: nextStreak,
      bestDailyStreak: nextBest,
      lastActiveDateKey: todayKey,
      weeklyStamps: nextWeeklyStamps,
      lastStampDateKey: todayKey,
      streakShields: nextShields,
      lastShieldSavedDateKey,
    },
    streakIncremented: true,
    shieldUsed,
    stampDayAwarded: nextWeeklyStamps,
    stampBonusCoins,
    stampBonusShield,
  };
}

/**
 * Deterministic daily seed PRNG (mulberry32) so every Hong Kong calendar date
 * gets a curated, fresh 3-question Daily DSE Blitz.
 */
export function createSeededRng(seedStr: string): () => number {
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  let a = h >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface DailyChallengePlan {
  dateKey: string;
  featuredNodeId: SkillNodeId;
  nodeIds: [SkillNodeId, SkillNodeId, SkillNodeId];
  formats: ['mc', 'drag_drop', 'mc'];
}

/**
 * Generates today's 3-question Daily DSE Blitz plan across rotating Foundation topics
 * (combining 2 Paper 2 MC + 1 Mobile Drag & Drop Builder).
 */
export function getDailyChallengePlan(dateKey: string = getHkDateKey()): DailyChallengePlan {
  const rng = createSeededRng(`hkdse-daily-${dateKey}`);
  const allIds = SYLLABUS_NODES.map((n) => n.id);
  const startIdx = Math.floor(rng() * allIds.length);
  const first = allIds[startIdx % allIds.length];
  const second = allIds[(startIdx + 2) % allIds.length];
  const third = allIds[(startIdx + 5) % allIds.length];

  return {
    dateKey,
    featuredNodeId: first,
    nodeIds: [first, second, third],
    formats: ['mc', 'drag_drop', 'mc'],
  };
}
