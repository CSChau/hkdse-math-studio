import type {
  BilingualText,
  CompletedMissionDigest,
  DailyStreakState,
  HkdseTitleId,
  Language,
  MissionSession,
  NodeProgress,
  SkillNodeId,
  TrapBountyProgress,
} from '../types';
import { SYLLABUS_NODE_MAP } from './syllabus';

// ── 1. Tier-5 Topic Boss Battles ──────────────────────────────────────────────

export const BOSS_RULES = {
  ROUNDS: 5,
  MAX_HP: 100,
  /** 4 clean hits × 25 = 100 HP (matches exact Tier-5 >= 80% mastery rule!) */
  DAMAGE_PER_CLEAN_HIT: 25,
  VICTORY_COINS: 45,
  VICTORY_XP: 25,
} as const;

export interface TopicBossDefinition {
  nodeId: SkillNodeId;
  name: BilingualText;
  epithet: BilingualText;
  accentHex: string;
  badgeCode: string;
}

export const TOPIC_BOSS_MAP: Record<SkillNodeId, TopicBossDefinition> = {
  indices_subject: {
    nodeId: 'indices_subject',
    name: { en: 'The Exponent Forger', zh: '指數鍛造師' },
    epithet: { en: 'Tier-5 Indices & Subject Gatekeeper', zh: '第 5 層指數與主項守關者' },
    accentHex: '#0F766E',
    badgeCode: 'BOSS-01',
  },
  factorization_percent: {
    nodeId: 'factorization_percent',
    name: { en: 'The Cross-Factor Warden', zh: '十字分解守衛' },
    epithet: { en: 'Tier-5 Factorization & Percentage Gatekeeper', zh: '第 5 層因式與百分法守關者' },
    accentHex: '#B45309',
    badgeCode: 'BOSS-02',
  },
  quadratic_equations: {
    nodeId: 'quadratic_equations',
    name: { en: 'The Phantom Root', zh: '幽靈零根使者' },
    epithet: { en: 'Tier-5 Quadratic Equations Gatekeeper', zh: '第 5 層一元二次方程守關者' },
    accentHex: '#1D4ED8',
    badgeCode: 'BOSS-03',
  },
  functions_graphs: {
    nodeId: 'functions_graphs',
    name: { en: 'The Parabola Architect', zh: '拋物線建築師' },
    epithet: { en: 'Tier-5 Functions & Graphs Gatekeeper', zh: '第 5 層函數與圖像守關者' },
    accentHex: '#7C3AED',
    badgeCode: 'BOSS-04',
  },
  polynomials: {
    nodeId: 'polynomials',
    name: { en: 'The Remainder Sentinel', zh: '餘式審判官' },
    epithet: { en: 'Tier-5 Polynomials Gatekeeper', zh: '第 5 層多項式守關者' },
    accentHex: '#BE123C',
    badgeCode: 'BOSS-05',
  },
  variations: {
    nodeId: 'variations',
    name: { en: 'The Proportion Weaver', zh: '變分編織者' },
    epithet: { en: 'Tier-5 Variations Gatekeeper', zh: '第 5 層變分守關者' },
    accentHex: '#0369A1',
    badgeCode: 'BOSS-06',
  },
  coordinate_geometry: {
    nodeId: 'coordinate_geometry',
    name: { en: 'The Perpendicular Surveyor', zh: '垂直測繪官' },
    epithet: { en: 'Tier-5 Coordinate Geometry Gatekeeper', zh: '第 5 層坐標幾何守關者' },
    accentHex: '#047857',
    badgeCode: 'BOSS-07',
  },
  inequalities: {
    nodeId: 'inequalities',
    name: { en: 'The Sign-Flip Warden', zh: '反號守關者' },
    epithet: { en: 'Tier-5 Linear Inequalities Gatekeeper', zh: '第 5 層不等式守關者' },
    accentHex: '#C2410C',
    badgeCode: 'BOSS-08',
  },
};

// ── 2. Wanted Trap Bounties & Spot-the-Trap Rewards ───────────────────────────

export const BOUNTY_RULES = {
  TARGET_HITS: 3,
  REWARD_COINS: 50,
  REWARD_XP: 25,
} as const;

export const SPOT_TRAP_RULES = {
  ROUNDS_PER_SET: 5,
  PER_CATCH_COINS: 6,
  PER_CATCH_XP: 8,
  SET_COMPLETE_COINS: 20,
  SET_COMPLETE_XP: 10,
} as const;

// ── 3. Unlockable Evidence-Based HKDSE Titles ─────────────────────────────────

export interface HkdseTitleDefinition {
  id: HkdseTitleId;
  label: BilingualText;
  requirement: BilingualText;
  isDefault?: boolean;
  evaluateUnlock: (ctx: TitleEvaluationContext) => boolean;
}

export interface TitleEvaluationContext {
  nodes: Record<SkillNodeId, NodeProgress>;
  completedMissions: CompletedMissionDigest[];
  defeatedBossNodes: SkillNodeId[];
  spotTrapsCaught: number;
  bountiesClearedCount: number;
}

export const HKDSE_TITLES: HkdseTitleDefinition[] = [
  {
    id: 'foundation_explorer',
    label: { en: 'Foundation Explorer', zh: '基礎探索者' },
    requirement: { en: 'Included by default', zh: '預設稱號' },
    isDefault: true,
    evaluateUnlock: () => true,
  },
  {
    id: 'sign_flip_guardian',
    label: { en: 'Sign-Flip Guardian', zh: '反號守護者' },
    requirement: {
      en: 'Record 5 independent solutions in Inequalities',
      zh: '於一元一次不等式累積 5 題獨立答對',
    },
    evaluateUnlock: (ctx) =>
      (ctx.nodes.inequalities?.independentCorrect ?? ctx.nodes.inequalities?.totalCorrect ?? 0) >= 5,
  },
  {
    id: 'zero_root_hunter',
    label: { en: 'Zero-Root Hunter', zh: '零漏根獵人' },
    requirement: {
      en: 'Record 5 independent solutions in Quadratic Equations',
      zh: '於一元二次方程累積 5 題獨立答對',
    },
    evaluateUnlock: (ctx) =>
      (ctx.nodes.quadratic_equations?.independentCorrect ??
        ctx.nodes.quadratic_equations?.totalCorrect ??
        0) >= 5,
  },
  {
    id: 'fx50_tactician',
    label: { en: 'fx-50FH II Tactician', zh: '計數機戰術師' },
    requirement: {
      en: 'Complete 3 missions across Quadratics, Polynomials, or Coordinate Geometry',
      zh: '於二次方程、多項式或坐標幾何共完成 3 個任務',
    },
    evaluateUnlock: (ctx) => {
      const calcNodes = new Set<SkillNodeId>([
        'quadratic_equations',
        'polynomials',
        'coordinate_geometry',
      ]);
      const count = ctx.completedMissions.filter((m) => calcNodes.has(m.nodeId)).length;
      return count >= 3;
    },
  },
  {
    id: 'comeback_specialist',
    label: { en: 'Comeback Specialist', zh: '逆轉專家' },
    requirement: {
      en: 'Record 3 independent mistake recoveries',
      zh: '累積 3 次獨立修正突破',
    },
    evaluateUnlock: (ctx) =>
      ctx.completedMissions.reduce((s, m) => s + m.recoveredCount, 0) >= 3,
  },
  {
    id: 'trap_detector',
    label: { en: 'Trap Detector', zh: '捉錯達人' },
    requirement: {
      en: 'Catch 5 exam traps in Spot the Trap',
      zh: '於「捉錯處」模式成功揪出 5 個陷阱',
    },
    evaluateUnlock: (ctx) => ctx.spotTrapsCaught >= 5,
  },
  {
    id: 'bounty_hunter',
    label: { en: 'Trap Neutralizer', zh: '陷阱清道夫' },
    requirement: {
      en: 'Neutralize 1 Wanted Trap bounty in the Mistake Clinic',
      zh: '於錯題診所清除 1 個通緝陷阱懸賞',
    },
    evaluateUnlock: (ctx) => ctx.bountiesClearedCount >= 1,
  },
  {
    id: 'boss_slayer',
    label: { en: 'Tier-5 Boss Clearer', zh: '五層守關破局者' },
    requirement: {
      en: 'Defeat any Tier-5 Topic Boss',
      zh: '擊敗任何一個第 5 層課題守關 Boss',
    },
    evaluateUnlock: (ctx) => ctx.defeatedBossNodes.length >= 1,
  },
];

export const HKDSE_TITLE_MAP: Record<HkdseTitleId, HkdseTitleDefinition> = HKDSE_TITLES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<HkdseTitleId, HkdseTitleDefinition>
);

export function evaluateUnlockedTitles(ctx: TitleEvaluationContext): HkdseTitleId[] {
  return HKDSE_TITLES.filter((t) => t.evaluateUnlock(ctx)).map((t) => t.id);
}

// ── 4. Section A Readiness Ladder (Honest Evidence-Based Tier) ────────────────

export interface ReadinessStage {
  id: 'warmup' | 'core_solid' | 'section_a_ready' | 'paper2_sharp';
  label: BilingualText;
  detail: BilingualText;
  progressPercent: number;
}

export function getSectionAReadiness(params: {
  masteredNodesCount: number;
  totalIndependentCorrect: number;
  totalNodes: number;
}): ReadinessStage {
  const { masteredNodesCount, totalIndependentCorrect, totalNodes } = params;

  if (masteredNodesCount >= 6 || (masteredNodesCount >= 4 && totalIndependentCorrect >= 80)) {
    return {
      id: 'paper2_sharp',
      label: { en: 'Paper 2 Sharp', zh: '卷二基礎精熟' },
      detail: {
        en: `${masteredNodesCount}/${totalNodes} Foundation pillars mastered · ${totalIndependentCorrect} independent solves`,
        zh: `已精通 ${masteredNodesCount}/${totalNodes} 個基礎課題・累計 ${totalIndependentCorrect} 題獨立答對`,
      },
      progressPercent: 100,
    };
  }

  if (masteredNodesCount >= 2 || totalIndependentCorrect >= 35) {
    return {
      id: 'section_a_ready',
      label: { en: 'Section A Ready', zh: '甲部基礎就緒' },
      detail: {
        en: `${masteredNodesCount}/${totalNodes} pillars mastered · ${totalIndependentCorrect} independent solves`,
        zh: `已精通 ${masteredNodesCount}/${totalNodes} 個課題・累計 ${totalIndependentCorrect} 題獨立答對`,
      },
      progressPercent: 72,
    };
  }

  if (masteredNodesCount >= 1 || totalIndependentCorrect >= 12) {
    return {
      id: 'core_solid',
      label: { en: 'Core Building', zh: '核心穩步建立' },
      detail: {
        en: `${totalIndependentCorrect} independent solves recorded across Foundation topics`,
        zh: `已於基礎課題累積 ${totalIndependentCorrect} 題獨立答對實證`,
      },
      progressPercent: 42,
    };
  }

  return {
    id: 'warmup',
    label: { en: 'Warm-Up Stage', zh: '熱身起步階段' },
    detail: {
      en: `${totalIndependentCorrect}/12 independent solves to reach Core Building`,
      zh: `再累積 ${Math.max(0, 12 - totalIndependentCorrect)} 題獨立答對即可晉升「核心穩步建立」`,
    },
    progressPercent: Math.max(8, Math.min(35, Math.round((totalIndependentCorrect / 12) * 35))),
  };
}

// ── 5. Wordle-Style Spoiler-Free Share Card Formatter ─────────────────────────

export function formatMissionShareCard(params: {
  mission: MissionSession;
  dailyStreak: DailyStreakState;
  equippedTitle: HkdseTitleId;
  language: Language;
}): string {
  const { mission, dailyStreak, equippedTitle, language } = params;
  const titleLabel = HKDSE_TITLE_MAP[equippedTitle]?.label[language] ?? '';
  const squares = mission.items
    .map((it) => {
      if (it.firstAttemptCorrect) return '🟩';
      if (it.status === 'correct') return '🟦';
      return '⬜';
    })
    .join('');

  const independentCount = mission.items.filter((it) => it.firstAttemptCorrect).length;
  const dateLabel = mission.dailyDateKey ?? mission.completedAt?.slice(0, 10) ?? '';
  const maxCombo = mission.maxCombo ?? 0;

  if (mission.mode === 'boss_battle') {
    const boss = TOPIC_BOSS_MAP[mission.nodeId];
    const bossStatus = mission.bossDefeated
      ? language === 'en'
        ? `🏆 Boss Cleared: ${boss.name.en}`
        : `🏆 擊敗守關者：${boss.name.zh}`
      : language === 'en'
        ? `⚔️ Boss HP left: ${mission.bossHp ?? 0}%`
        : `⚔️ 守關者餘血：${mission.bossHp ?? 0}%`;

    return [
      `HKDSE Math Studio · ${dateLabel}`,
      `${bossStatus}`,
      `${squares}  ${independentCount}/${mission.items.length} ${language === 'en' ? 'Independent' : '獨立答對'}${maxCombo >= 2 ? ` · ${maxCombo}× Combo` : ''}`,
      `🔥 ${dailyStreak.currentStreak}${language === 'en' ? '-Day Streak' : '日連勝'} · 🎖️ ${titleLabel}`,
    ].join('\n');
  }

  const modeTitle =
    mission.mode === 'daily_challenge'
      ? language === 'en'
        ? '⚡ Daily DSE Blitz'
        : '⚡ 每日 DSE 挑戰'
      : SYLLABUS_NODE_MAP[mission.nodeId].shortTitle[language];

  return [
    `HKDSE Math Studio · ${dateLabel}`,
    `${modeTitle}`,
    `${squares}  ${independentCount}/${mission.items.length} ${language === 'en' ? 'Independent' : '獨立答對'}${maxCombo >= 2 ? ` · ${maxCombo}× Combo` : ''}`,
    `🔥 ${dailyStreak.currentStreak}${language === 'en' ? '-Day Streak' : '日連勝'} · 🎖️ ${titleLabel}`,
  ].join('\n');
}

export function countClearedBounties(
  bounties: Partial<Record<string, TrapBountyProgress>> | undefined
): number {
  if (!bounties) return 0;
  return Object.values(bounties).filter((b) => Boolean(b?.clearedAt)).length;
}
