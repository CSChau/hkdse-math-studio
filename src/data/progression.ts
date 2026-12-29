import type {
  AchievementId,
  BilingualText,
  CompletedMissionDigest,
  MistakeCode,
  MistakeLogEntry,
  NodeProgress,
  SkillNodeId,
  Tier,
} from '../types';
import { SYLLABUS_NODE_MAP, SYLLABUS_NODES } from './syllabus';
import { MISTAKE_MAP } from './mistakeTaxonomy';

/**
 * Configurable Practice XP Rules (kept separate from Mathematical Skill Evidence).
 * Rewards are strictly idempotent via rewardLedger keys.
 */
export const XP_RULES = {
  FIRST_ATTEMPT_CORRECT: 10,
  SUPPORTED_CORRECT: 6,
  MISSION_COMPLETE: 10,
} as const;

export const DEFAULT_MISSION_LENGTH = 5 as const;

/**
 * Computes the deterministic Practice XP for resolving a question.
 * - Independent first-attempt correct (no prior wrong attempts, no hint, no full reveal): 10 XP
 * - Correct after a hint or prior wrong attempt (without full reveal): 6 XP total
 * - Viewing Level-3 worked solution alone does NOT award independent XP (0 XP if reviewed only; 6 XP if solved after hint/retry without full solution dump, or 0 if full reveal used)
 */
export function computeQuestionXp(params: {
  correct: boolean;
  wrongAttemptsBefore: number;
  usedHint: boolean;
  usedFullReveal: boolean;
}): number {
  if (!params.correct) return 0;
  // Viewing the full worked solution alone does not count as an independent or rewarded solution
  if (params.usedFullReveal) return 0;
  if (params.wrongAttemptsBefore === 0 && !params.usedHint) {
    return XP_RULES.FIRST_ATTEMPT_CORRECT;
  }
  return XP_RULES.SUPPORTED_CORRECT;
}

/**
 * Applies an idempotent reward entry to the ledger.
 * If the exact rewardKey already exists, awards 0 additional XP.
 */
export function claimIdempotentReward(
  ledger: Record<string, number>,
  rewardKey: string,
  amount: number
): { nextLedger: Record<string, number>; deltaXp: number } {
  if (amount <= 0 || Object.prototype.hasOwnProperty.call(ledger, rewardKey)) {
    return { nextLedger: ledger, deltaXp: 0 };
  }
  return {
    nextLedger: {
      ...ledger,
      [rewardKey]: amount,
    },
    deltaXp: amount,
  };
}

/**
 * Practice Level derived purely from Practice XP (explicitly labelled as Practice Activity, never Mastery).
 */
export function getPracticeLevelInfo(practiceXp: number): {
  level: number;
  currentLevelXp: number;
  nextLevelSpan: number;
  progressPercent: number;
} {
  const span = 60;
  const level = Math.floor(practiceXp / span) + 1;
  const currentLevelXp = practiceXp % span;
  return {
    level,
    currentLevelXp,
    nextLevelSpan: span,
    progressPercent: Math.round((currentLevelXp / span) * 100),
  };
}

export interface AchievementDefinition {
  id: AchievementId;
  title: BilingualText;
  description: BilingualText;
  requirement: BilingualText;
}

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first_mission',
    title: { en: 'First Mission Complete', zh: '完成首個小任務' },
    description: {
      en: 'Completed your first short HKDSE Paper 2 mission.',
      zh: '順利完成你的第一個 HKDSE 卷二短任務。',
    },
    requirement: { en: 'Complete 1 short mission', zh: '完成 1 個小任務' },
  },
  {
    id: 'first_recovery',
    title: { en: 'Independent Recovery', zh: '獨立修正突破' },
    description: {
      en: 'Solved a related question independently after practising with support.',
      zh: '在查看提示或重試後，獨立答對下一道相關題目。',
    },
    requirement: {
      en: 'Solve a fresh related question independently after support',
      zh: '在輔助練習後獨立答對相關新題',
    },
  },
  {
    id: 'first_review_mission',
    title: { en: 'Mistake Clinic Review', zh: '完成錯題重溫任務' },
    description: {
      en: 'Completed a targeted review mission launched from the Mistake Clinic.',
      zh: '完成一個由錯題診所啟動的針對性重溫任務。',
    },
    requirement: {
      en: 'Complete 1 Mistake Review mission',
      zh: '完成 1 個錯題重溫任務',
    },
  },
  {
    id: 'three_sessions',
    title: { en: 'Steady Practice Rhythm', zh: '穩定練習節奏' },
    description: {
      en: 'Completed missions across 3 separate study occasions.',
      zh: '於 3 個不同練習時段完成數學任務。',
    },
    requirement: {
      en: 'Complete missions on 3 separate occasions',
      zh: '於 3 個不同時段完成任務',
    },
  },
  {
    id: 'ten_independent',
    title: { en: '10 Independent Solutions', zh: '累計 10 題獨立解題' },
    description: {
      en: 'Demonstrated 10 first-attempt independent solutions across Foundation topics.',
      zh: '於基礎課題累積 10 題首次嘗試即獨立答對的實證。',
    },
    requirement: {
      en: 'Record 10 independent first-attempt solutions',
      zh: '累積 10 題首次獨立答對',
    },
  },
];

export const ACHIEVEMENT_MAP: Record<AchievementId, AchievementDefinition> = ACHIEVEMENTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<AchievementId, AchievementDefinition>
);

export interface EvidenceMetrics {
  completedMissionsCount: number;
  reviewMissionsCount: number;
  distinctSessionDays: number;
  totalIndependentCorrect: number;
  totalRecoveries: number;
  masteredNodesCount: number;
}

export function computeEvidenceMetrics(params: {
  nodes: Record<SkillNodeId, NodeProgress>;
  completedMissions: CompletedMissionDigest[];
  sessionDates: string[];
}): EvidenceMetrics {
  const nodeList = Object.values(params.nodes);
  const totalIndependentCorrect = nodeList.reduce(
    (sum, n) => sum + (n.independentCorrect ?? n.totalCorrect),
    0
  );
  const masteredNodesCount = nodeList.filter((n) => n.mastered).length;
  const completedMissionsCount = params.completedMissions.length;
  const reviewMissionsCount = params.completedMissions.filter((m) => m.mode === 'review').length;
  const totalRecoveries = params.completedMissions.reduce((sum, m) => sum + m.recoveredCount, 0);
  const distinctSessionDays = Math.max(
    new Set(params.sessionDates).size,
    new Set(params.completedMissions.map((m) => m.completedAt.slice(0, 10))).size
  );

  return {
    completedMissionsCount,
    reviewMissionsCount,
    distinctSessionDays,
    totalIndependentCorrect,
    totalRecoveries,
    masteredNodesCount,
  };
}

export function evaluateAchievements(
  currentUnlocked: Partial<Record<AchievementId, string>>,
  metrics: EvidenceMetrics,
  nowIso: string
): {
  nextUnlocked: Partial<Record<AchievementId, string>>;
  newlyUnlocked: AchievementId[];
} {
  const checks: Array<{ id: AchievementId; met: boolean }> = [
    { id: 'first_mission', met: metrics.completedMissionsCount >= 1 },
    { id: 'first_recovery', met: metrics.totalRecoveries >= 1 },
    { id: 'first_review_mission', met: metrics.reviewMissionsCount >= 1 },
    { id: 'three_sessions', met: metrics.distinctSessionDays >= 3 },
    { id: 'ten_independent', met: metrics.totalIndependentCorrect >= 10 },
  ];

  const nextUnlocked = { ...currentUnlocked };
  const newlyUnlocked: AchievementId[] = [];

  for (const item of checks) {
    if (item.met && !nextUnlocked[item.id]) {
      nextUnlocked[item.id] = nowIso;
      newlyUnlocked.push(item.id);
    }
  }

  return { nextUnlocked, newlyUnlocked };
}

export interface MissionRecommendation {
  nodeId: SkillNodeId;
  tier: Tier;
  mode: 'practice' | 'review';
  remediationCode: MistakeCode | null;
  reason: BilingualText;
}

/**
 * Recommends one clear, honest next short mission based on recorded evidence:
 * 1. If a topic has repeated recent mistakes (>= 2 logs), suggest a Review mission for that node.
 * 2. Otherwise if a topic is actively in progress (not yet mastered), continue it.
 * 3. Otherwise suggest a clear F.5 Paper 2 starter (Functions & Graphs / Coordinate Geometry / Indices).
 */
export function recommendNextMission(
  nodes: Record<SkillNodeId, NodeProgress>,
  mistakeLogs: MistakeLogEntry[]
): MissionRecommendation {
  // 1. Check most frequent recent mistake pattern (at least 2 hits)
  if (mistakeLogs.length >= 2) {
    const counts = new Map<MistakeCode, number>();
    for (const log of mistakeLogs.slice(0, 20)) {
      counts.set(log.code, (counts.get(log.code) ?? 0) + 1);
    }
    let topCode: MistakeCode | null = null;
    let topCount = 0;
    for (const [code, cnt] of counts.entries()) {
      if (cnt > topCount) {
        topCode = code;
        topCount = cnt;
      }
    }
    if (topCode && topCount >= 2 && MISTAKE_MAP[topCode]) {
      const def = MISTAKE_MAP[topCode];
      const prog = nodes[def.nodeId];
      return {
        nodeId: def.nodeId,
        tier: prog?.currentTier ?? 2,
        mode: 'review',
        remediationCode: topCode,
        reason: {
          en: `Recent pattern ${topCode} (${def.enLabel}) appeared ${topCount} times—short review drill.`,
          zh: `近期錯誤模式 ${topCode}（${def.zhLabel}）出現 ${topCount} 次，建議進行針對重溫。`,
        },
      };
    }
  }

  // 2. Continue an active, unmastered node
  const activeNode = SYLLABUS_NODES.find((n) => {
    const p = nodes[n.id];
    return p && (p.totalAttempts > 0 || p.diagnosticCompleted) && !p.mastered;
  });
  if (activeNode) {
    const p = nodes[activeNode.id];
    return {
      nodeId: activeNode.id,
      tier: p.currentTier,
      mode: 'practice',
      remediationCode: null,
      reason: {
        en:
          p.currentTier === 5
            ? `Build Tier 5 mastery evidence (${p.tier5Correct}/${p.tier5Attempts} recorded so far).`
            : `Continue building Tier ${p.currentTier} confidence in ${activeNode.shortTitle.en}.`,
        zh:
          p.currentTier === 5
            ? `累積第 5 層精通實證（目前 ${p.tier5Correct}/${p.tier5Attempts}）。`
            : `延續「${activeNode.shortTitle.zh}」第 ${p.currentTier} 層練習進度。`,
      },
    };
  }

  // 3. Fresh starter recommendation
  const unstarted = SYLLABUS_NODES.find((n) => !nodes[n.id]?.mastered) ?? SYLLABUS_NODES[0];
  const fallbackNode = SYLLABUS_NODE_MAP[unstarted.id];
  return {
    nodeId: fallbackNode.id,
    tier: nodes[fallbackNode.id]?.currentTier ?? 2,
    mode: 'practice',
    remediationCode: null,
    reason: {
      en: `Core HKDSE Paper 2 Foundation topic—short 5-question mission with hints & Casio fx-50FH II tips.`,
      zh: `HKDSE 卷二核心基礎課題——5 題短任務，配搭步驟提示與 Casio fx-50FH II 指南。`,
    },
  };
}

/**
 * Transparent skill-evidence label (kept strictly distinct from Practice XP and unlock logic).
 */
export function getSkillEvidenceLabel(progress: NodeProgress): {
  status: BilingualText;
  detail: BilingualText;
} {
  const indep = progress.independentCorrect ?? progress.totalCorrect;
  if (progress.mastered) {
    return {
      status: { en: 'Mastered (Tier 5 ≥80%)', zh: '已精通（第 5 層 ≥80%）' },
      detail: {
        en: `${indep} independent solutions · Tier 5: ${progress.tier5Correct}/${progress.tier5Attempts}`,
        zh: `${indep} 題獨立答對 · 第 5 層：${progress.tier5Correct}/${progress.tier5Attempts}`,
      },
    };
  }
  if (progress.totalAttempts === 0 && !progress.diagnosticCompleted) {
    return {
      status: { en: 'Ready to Start', zh: '準備就緒' },
      detail: { en: 'No recorded attempts yet', zh: '尚未有作答記錄' },
    };
  }
  if (indep >= 4) {
    return {
      status: { en: 'Evidence Building', zh: '實證累積中' },
      detail: {
        en: `${indep} independent correct answers`,
        zh: `已累積 ${indep} 題獨立答對`,
      },
    };
  }
  return {
    status: { en: 'Practising', zh: '練習起步中' },
    detail: {
      en: `${indep} independent correct answers`,
      zh: `已累積 ${indep} 題獨立答對`,
    },
  };
}
