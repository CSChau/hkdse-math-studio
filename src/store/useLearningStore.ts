import { create } from 'zustand';
import { persist, createJSONStorage, type StateStorage } from 'zustand/middleware';
import type {
  AccessibilityPreferences,
  AchievementId,
  AiTutorConfig,
  AppView,
  CelebrationPayload,
  ClampedDiagnosticTier,
  CompletedMissionDigest,
  DailyProgressState,
  DailyQuestId,
  DailyStreakState,
  HkdseTitleId,
  Language,
  LearnerScaffolds,
  MistakeCode,
  MistakeLogEntry,
  MissionItemRecord,
  MissionMode,
  MissionSession,
  MobileQuestionStyle,
  NodeProgress,
  QuestionFormat,
  SelfRating,
  SkillNodeId,
  StudioEquipState,
  StudioSlot,
  Tier,
  TrapBountyProgress,
} from '../types';
import { SYLLABUS_NODES } from '../data/syllabus';
import {
  claimIdempotentReward,
  computeEvidenceMetrics,
  computeQuestionXp,
  DEFAULT_MISSION_LENGTH,
  evaluateAchievements,
  XP_RULES,
} from '../data/progression';
import {
  COIN_RULES,
  computeComboCoinBonus,
  createFreshDailyProgress,
  createSeededRng,
  DAILY_QUEST_MAP,
  DEFAULT_DAILY_STREAK,
  ensureTodayProgress,
  evaluateDailyStreakOnActivity,
  getDailyChallengePlan,
  getHkDateKey,
} from '../data/dailyRewards';
import {
  BOSS_RULES,
  BOUNTY_RULES,
  countClearedBounties,
  evaluateUnlockedTitles,
  HKDSE_TITLE_MAP,
  SPOT_TRAP_RULES,
  TOPIC_BOSS_MAP,
} from '../data/gamification';
import {
  DEFAULT_STUDIO_EQUIPPED,
  evaluateUnlockedStudioIds,
  STUDIO_ITEM_MAP,
} from '../data/studioCatalog';
import { sharedQuestionEngine } from '../engine/questionEngine';
import type { Rng } from '../engine/mathUtils';

export const STORAGE_KEY = 'hkdse-math-adaptive-journey-v1';
export const STORE_SCHEMA_VERSION = 4;

export interface PracticeOutcomeInput {
  nodeId: SkillNodeId;
  tier: Tier;
  correct: boolean;
  usedFullReveal: boolean;
  mistakeCode: MistakeCode | null;
  questionPromptEn: string;
  questionPromptZh: string;
  studentAnswer: string;
  canonicalLatex: string;
}

export interface PracticeOutcomeTransition {
  promotedTo: Tier | null;
  demotedTo: Tier | null;
  newlyMastered: boolean;
  xpEarned: number;
}

export interface MissionAnswerInput {
  itemId: string;
  selectedOptionId?: string | null;
  placedTileIds?: Record<string, string | null>;
  correct: boolean;
  mistakeCode: MistakeCode | null;
  studentAnswer: string;
}

export interface MissionAnswerOutcome {
  xpEarned: number;
  coinsEarned: number;
  comboCount: number;
  bossDamageDealt?: number;
  bountyHitRecorded?: boolean;
  transition: PracticeOutcomeTransition | null;
  recoveredIndependently: boolean;
  duplicateBlocked: boolean;
}

export interface StartMissionOptions {
  nodeId: SkillNodeId;
  tier?: Tier;
  targetCount?: 3 | 5 | 8;
  mode?: MissionMode;
  remediationCode?: MistakeCode | null;
  questionStyle?: MobileQuestionStyle;
}

export interface LearningStoreState {
  schemaVersion: number;
  language: Language;
  activeView: AppView;
  activeNodeId: SkillNodeId | null;
  remediationMistakeCode: MistakeCode | null;
  /** Practice XP (activity reward — strictly separate from Skill Evidence / Mastery) */
  xp: number;
  /** Spendable cosmetic Studio Coins earned from missions, combos, and daily quests */
  studioCoins: number;
  globalStreak: number;
  bestStreak: number;
  nodes: Record<SkillNodeId, NodeProgress>;
  mistakeLogs: MistakeLogEntry[];
  aiConfig: AiTutorConfig;
  scaffolds: LearnerScaffolds;
  preferences: AccessibilityPreferences;

  // Schema v2 — Short Missions, Idempotent Rewards, Studio & Evidence-Based Achievements
  activeMission: MissionSession | null;
  completedMissions: CompletedMissionDigest[];
  rewardLedger: Record<string, number>;
  sessionDates: string[];
  unlockedAchievements: Partial<Record<AchievementId, string>>;
  unlockedStudioIds: string[];
  equippedStudio: StudioEquipState;
  storageNotice: string | null;

  // Schema v3 — Daily Streak, Streak Shield, Daily Quests, Coin Shop & Celebrations
  dailyStreak: DailyStreakState;
  dailyProgress: DailyProgressState;
  purchasedStudioIds: string[];
  celebration: CelebrationPayload | null;

  // Schema v4 — Tier-5 Boss Battles, Spot the Trap, Wanted Trap Bounties & HKDSE Titles
  defeatedBossNodes: SkillNodeId[];
  spotTrapsCaught: number;
  trapBounties: Partial<Record<MistakeCode, TrapBountyProgress>>;
  unlockedTitles: HkdseTitleId[];
  equippedTitle: HkdseTitleId;

  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  toggleScaffold: (key: keyof LearnerScaffolds) => void;
  updatePreferences: (partial: Partial<AccessibilityPreferences>) => void;
  navigateToSkillTree: () => void;
  navigateToMistakeClinic: () => void;
  navigateToStudio: () => void;
  navigateToSpotTrap: () => void;
  openDiagnostic: (nodeId: SkillNodeId) => void;
  openPractice: (nodeId: SkillNodeId, remediationCode?: MistakeCode | null) => void;
  startMission: (options: StartMissionOptions) => void;
  startBossBattle: (nodeId: SkillNodeId, questionStyle?: MobileQuestionStyle) => void;
  startDailyChallenge: (dateKey?: string) => void;
  resumeActiveMission: () => void;
  abandonActiveMission: () => void;
  markMissionHintUsed: (itemId: string, isFullReveal: boolean) => void;
  submitMissionAnswer: (input: MissionAnswerInput) => MissionAnswerOutcome;
  markMissionItemReviewed: (itemId: string) => void;
  advanceMissionItem: () => void;
  recordSpotTrapCatch: (params: {
    trapId: string;
    mistakeCode: MistakeCode;
    firstTry: boolean;
  }) => { xpEarned: number; coinsEarned: number; bountyCleared: boolean };
  completeSpotTrapSet: (setId: string, caughtCount: number) => { xpEarned: number; coinsEarned: number };
  claimDailyQuest: (questId: DailyQuestId) => { claimed: boolean; coinsDelta: number; xpDelta: number };
  purchaseStudioItem: (itemId: string) => boolean;
  purchaseStreakShield: () => boolean;
  equipStudioItem: (slot: StudioSlot, itemId: string) => void;
  equipTitle: (titleId: HkdseTitleId) => void;
  dismissCelebration: () => void;
  completeDiagnostic: (
    nodeId: SkillNodeId,
    selfRating: SelfRating,
    placedTier: ClampedDiagnosticTier,
    mistakes: Array<{
      code: MistakeCode;
      tier: Tier;
      promptEn: string;
      promptZh: string;
      studentAnswer: string;
      canonicalLatex: string;
    }>
  ) => void;
  recordPracticeAttempt: (input: PracticeOutcomeInput) => PracticeOutcomeTransition;
  updateAiConfig: (partial: Partial<AiTutorConfig>) => void;
  exportSnapshotJson: () => string;
  resetAllProgress: () => void;
}

export function createInitialNodeProgress(nodeId: SkillNodeId): NodeProgress {
  return {
    nodeId,
    diagnosticCompleted: false,
    selfRating: null,
    diagnosticPlacementTier: null,
    currentTier: 1,
    highestTierReached: 1,
    consecutiveCorrect: 0,
    consecutiveWrong: 0,
    totalAttempts: 0,
    totalCorrect: 0,
    independentCorrect: 0,
    supportedCorrect: 0,
    tier5Attempts: 0,
    tier5Correct: 0,
    mastered: false,
    masteredAt: null,
  };
}

export function createInitialNodesMap(): Record<SkillNodeId, NodeProgress> {
  return SYLLABUS_NODES.reduce((acc, node) => {
    acc[node.id] = createInitialNodeProgress(node.id);
    return acc;
  }, {} as Record<SkillNodeId, NodeProgress>);
}

const DEFAULT_AI_CONFIG: AiTutorConfig = {
  enabled: false,
  provider: 'gemini',
  apiKey: '',
  endpoint: '',
  model: 'gemini-2.5-flash',
};

const DEFAULT_SCAFFOLDS: LearnerScaffolds = {
  showDualTermPeek: false,
  showFormulaDrawer: false,
};

const DEFAULT_PREFERENCES: AccessibilityPreferences = {
  reducedMotion: false,
  soundEnabled: false,
  defaultMissionLength: DEFAULT_MISSION_LENGTH,
  questionStyle: 'mixed',
};

const DEFAULT_UNLOCKED_STUDIO = Object.values(DEFAULT_STUDIO_EQUIPPED);

/**
 * Resilient localStorage adapter: gracefully catches storage quota or malformed JSON errors
 * without crashing or silently deleting existing progress.
 */
let detectedStorageWarning: string | null = null;

const safeStorage: StateStorage = {
  getItem: (name: string): string | null => {
    try {
      const raw = window.localStorage.getItem(name);
      if (raw === null) return null;
      JSON.parse(raw);
      return raw;
    } catch {
      detectedStorageWarning =
        'Saved browser data could not be read cleanly. Existing storage was left untouched.';
      return null;
    }
  },
  setItem: (name: string, value: string): void => {
    try {
      window.localStorage.setItem(name, value);
    } catch {
      detectedStorageWarning =
        'Browser storage is full or unavailable. Progress in this tab may not persist after closing.';
    }
  },
  removeItem: (name: string): void => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore storage errors on remove
    }
  },
};

function resolveItemFormat(
  style: MobileQuestionStyle,
  index: number
): QuestionFormat {
  if (style === 'drag_drop') return 'drag_drop';
  if (style === 'mc') return 'mc';
  // Mixed Mobile mode: weaves Drag & Drop Tile Builders into Q2, Q5, Q8 cleanly
  return index % 3 === 1 ? 'drag_drop' : 'mc';
}

function makeMissionItem(
  missionId: string,
  index: number,
  nodeId: SkillNodeId,
  tier: Tier,
  isRecoveryCheck = false,
  format: QuestionFormat = 'mc',
  rng: Rng = Math.random
): MissionItemRecord {
  const question = sharedQuestionEngine.nextQuestion(nodeId, tier, format, rng);
  return {
    itemId: `${missionId}-q${index + 1}`,
    question,
    selectedOptionId: null,
    placedTileIds: {},
    wrongAttempts: 0,
    usedHint: false,
    usedFullReveal: false,
    status: 'pending',
    firstAttemptCorrect: false,
    recoveredAfterSupport: false,
    detectedMistakeCode: null,
    xpAwarded: 0,
    coinsAwarded: 0,
    isRecoveryCheck,
  };
}

/**
 * Pure adaptive tier transition evaluator reused by both the Zustand store
 * and automated unit tests (diagnostic.test.ts).
 */
export function evaluateAdaptiveNodeUpdate(
  prev: NodeProgress,
  correct: boolean,
  usedFullReveal: boolean,
  wasIndependentFirstTry?: boolean
): { next: NodeProgress; transition: PracticeOutcomeTransition } {
  const cleanCorrect = correct && !usedFullReveal;
  const totalAttempts = prev.totalAttempts + 1;
  const totalCorrect = prev.totalCorrect + (cleanCorrect ? 1 : 0);

  const prevIndep = prev.independentCorrect ?? prev.totalCorrect;
  const prevSupp = prev.supportedCorrect ?? 0;
  const independentCorrect =
    cleanCorrect && (wasIndependentFirstTry ?? true) ? prevIndep + 1 : prevIndep;
  const supportedCorrect =
    cleanCorrect && wasIndependentFirstTry === false ? prevSupp + 1 : prevSupp;

  let currentTier: Tier = prev.currentTier;
  let consecutiveCorrect = cleanCorrect ? prev.consecutiveCorrect + 1 : 0;
  let consecutiveWrong = !correct ? prev.consecutiveWrong + 1 : 0;

  let tier5Attempts = prev.tier5Attempts;
  let tier5Correct = prev.tier5Correct;

  if (prev.currentTier === 5) {
    tier5Attempts += 1;
    if (cleanCorrect) {
      tier5Correct += 1;
    }
  }

  let promotedTo: Tier | null = null;
  let demotedTo: Tier | null = null;

  // Promote 1 tier after 2 consecutive clean correct answers (for Tiers 1–4)
  if (cleanCorrect && consecutiveCorrect >= 2 && currentTier < 5) {
    currentTier = (currentTier + 1) as Tier;
    promotedTo = currentTier;
    consecutiveCorrect = 0;
  }

  // Demote 1 tier (floored at Tier 1) after 2 consecutive misses
  if (!correct && consecutiveWrong >= 2 && currentTier > 1) {
    currentTier = (currentTier - 1) as Tier;
    demotedTo = currentTier;
    consecutiveWrong = 0;
  }

  const highestTierReached = Math.max(prev.highestTierReached, currentTier) as Tier;

  // Strict Mastery Rule: Tier 5 >= 80% accuracy with minimum 5 Tier-5 questions
  const meetsMastery = tier5Attempts >= 5 && tier5Correct / tier5Attempts >= 0.8;
  const newlyMastered = !prev.mastered && meetsMastery;
  const mastered = prev.mastered || meetsMastery;
  const masteredAt = newlyMastered ? new Date().toISOString() : prev.masteredAt;

  // Deterministic XP aligns with configurable XP_RULES
  const xpEarned = computeQuestionXp({
    correct,
    wrongAttemptsBefore: wasIndependentFirstTry === false ? 1 : 0,
    usedHint: false,
    usedFullReveal,
  });

  return {
    next: {
      ...prev,
      currentTier,
      highestTierReached,
      consecutiveCorrect,
      consecutiveWrong,
      totalAttempts,
      totalCorrect,
      independentCorrect,
      supportedCorrect,
      tier5Attempts,
      tier5Correct,
      mastered,
      masteredAt,
    },
    transition: {
      promotedTo,
      demotedTo,
      newlyMastered,
      xpEarned,
    },
  };
}

export const useLearningStore = create<LearningStoreState>()(
  persist(
    (set, get) => ({
      schemaVersion: STORE_SCHEMA_VERSION,
      language: 'en',
      activeView: 'skill_tree',
      activeNodeId: null,
      remediationMistakeCode: null,
      xp: 0,
      studioCoins: 0,
      globalStreak: 0,
      bestStreak: 0,
      nodes: createInitialNodesMap(),
      mistakeLogs: [],
      aiConfig: DEFAULT_AI_CONFIG,
      scaffolds: DEFAULT_SCAFFOLDS,
      preferences: DEFAULT_PREFERENCES,

      activeMission: null,
      completedMissions: [],
      rewardLedger: {},
      sessionDates: [],
      unlockedAchievements: {},
      unlockedStudioIds: [...DEFAULT_UNLOCKED_STUDIO],
      equippedStudio: { ...DEFAULT_STUDIO_EQUIPPED },
      storageNotice: detectedStorageWarning,

      dailyStreak: { ...DEFAULT_DAILY_STREAK },
      dailyProgress: createFreshDailyProgress(),
      purchasedStudioIds: [],
      celebration: null,

      defeatedBossNodes: [],
      spotTrapsCaught: 0,
      trapBounties: {},
      unlockedTitles: ['foundation_explorer'],
      equippedTitle: 'foundation_explorer',

      setLanguage: (lang) => set({ language: lang }),
      toggleLanguage: () =>
        set((state) => ({ language: state.language === 'en' ? 'zh' : 'en' })),

      toggleScaffold: (key) =>
        set((state) => {
          const current = state.scaffolds ?? DEFAULT_SCAFFOLDS;
          return {
            scaffolds: {
              ...current,
              [key]: !current[key],
            },
          };
        }),

      updatePreferences: (partial) =>
        set((state) => ({
          preferences: {
            ...(state.preferences ?? DEFAULT_PREFERENCES),
            ...partial,
          },
        })),

      dismissCelebration: () => set({ celebration: null }),

      navigateToSkillTree: () =>
        set({
          activeView: 'skill_tree',
          activeNodeId: null,
          remediationMistakeCode: null,
        }),

      navigateToMistakeClinic: () =>
        set({
          activeView: 'mistake_clinic',
          remediationMistakeCode: null,
        }),

      navigateToStudio: () =>
        set({
          activeView: 'studio',
          remediationMistakeCode: null,
        }),

      navigateToSpotTrap: () =>
        set({
          activeView: 'spot_trap',
          activeNodeId: null,
          remediationMistakeCode: null,
        }),

      openDiagnostic: (nodeId) =>
        set({
          activeView: 'diagnostic',
          activeNodeId: nodeId,
          remediationMistakeCode: null,
        }),

      openPractice: (nodeId, remediationCode = null) => {
        const state = get();
        // If the exact same unfinished mission is already active, resume it seamlessly
        if (
          state.activeMission &&
          !state.activeMission.completedAt &&
          state.activeMission.nodeId === nodeId &&
          state.activeMission.remediationCode === remediationCode
        ) {
          set({
            activeView: 'practice',
            activeNodeId: nodeId,
            remediationMistakeCode: remediationCode,
          });
          return;
        }
        get().startMission({
          nodeId,
          mode: remediationCode ? 'review' : 'practice',
          remediationCode,
          targetCount: state.preferences?.defaultMissionLength ?? DEFAULT_MISSION_LENGTH,
          questionStyle: remediationCode ? 'mc' : state.preferences?.questionStyle ?? 'mixed',
        });
      },

      startMission: (options) => {
        const state = get();
        const prevNode = state.nodes[options.nodeId] ?? createInitialNodeProgress(options.nodeId);
        const startTier: Tier = options.tier ?? prevNode.currentTier;
        const targetCount =
          options.targetCount ?? state.preferences?.defaultMissionLength ?? DEFAULT_MISSION_LENGTH;
        const mode: MissionMode =
          options.mode ?? (options.remediationCode ? 'review' : 'practice');
        // Programmatic callers omitting questionStyle stay backward-compatible with 'mc'
        const questionStyle: MobileQuestionStyle = options.questionStyle ?? 'mc';
        const missionId = `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const firstFormat = resolveItemFormat(questionStyle, 0);
        const firstItem = makeMissionItem(
          missionId,
          0,
          options.nodeId,
          startTier,
          false,
          firstFormat
        );

        const nextNode: NodeProgress = {
          ...prevNode,
          currentTier: startTier,
          highestTierReached: Math.max(prevNode.highestTierReached, startTier) as Tier,
        };

        const mission: MissionSession = {
          id: missionId,
          nodeId: options.nodeId,
          mode,
          targetCount,
          startingTier: startTier,
          currentIndex: 0,
          items: [firstItem],
          startedAt: new Date().toISOString(),
          completedAt: null,
          remediationCode: options.remediationCode ?? null,
          completionBonusAwarded: false,
          newlyUnlockedAchievements: [],
          newlyUnlockedStudioItems: [],
          comboCount: 0,
          maxCombo: 0,
          coinsEarned: 0,
          questionStyle,
          ...(mode === 'boss_battle'
            ? {
                bossHp: BOSS_RULES.MAX_HP,
                bossMaxHp: BOSS_RULES.MAX_HP,
                bossDefeated: false,
              }
            : {}),
        };

        set({
          activeView: 'practice',
          activeNodeId: options.nodeId,
          remediationMistakeCode: options.remediationCode ?? null,
          activeMission: mission,
          dailyProgress: ensureTodayProgress(state.dailyProgress),
          nodes: {
            ...state.nodes,
            [options.nodeId]: nextNode,
          },
        });
      },

      startBossBattle: (nodeId, questionStyle) => {
        const state = get();
        const style = questionStyle ?? state.preferences?.questionStyle ?? 'mixed';
        get().startMission({
          nodeId,
          tier: 5,
          targetCount: BOSS_RULES.ROUNDS,
          mode: 'boss_battle',
          remediationCode: null,
          questionStyle: style,
        });
      },

      startDailyChallenge: (dateKey = getHkDateKey()) => {
        const state = get();
        const plan = getDailyChallengePlan(dateKey);
        const firstNodeId = plan.nodeIds[0];
        const firstNodeProg = state.nodes[firstNodeId] ?? createInitialNodeProgress(firstNodeId);
        const startTier: Tier = Math.max(2, Math.min(4, firstNodeProg.currentTier)) as Tier;
        const missionId = `daily-${dateKey}-${Date.now().toString(36).slice(-4)}`;
        const rng = createSeededRng(`daily-q0-${dateKey}-${Math.random().toString(36).slice(2, 5)}`);
        const firstItem = makeMissionItem(
          missionId,
          0,
          firstNodeId,
          startTier,
          false,
          plan.formats[0],
          rng
        );

        const mission: MissionSession = {
          id: missionId,
          nodeId: firstNodeId,
          mode: 'daily_challenge',
          targetCount: 3,
          startingTier: startTier,
          currentIndex: 0,
          items: [firstItem],
          startedAt: new Date().toISOString(),
          completedAt: null,
          remediationCode: null,
          completionBonusAwarded: false,
          newlyUnlockedAchievements: [],
          newlyUnlockedStudioItems: [],
          comboCount: 0,
          maxCombo: 0,
          coinsEarned: 0,
          questionStyle: 'mixed',
          dailyDateKey: dateKey,
          dailyPlanNodes: [...plan.nodeIds],
        };

        set({
          activeView: 'practice',
          activeNodeId: firstNodeId,
          remediationMistakeCode: null,
          activeMission: mission,
          dailyProgress: ensureTodayProgress(state.dailyProgress, dateKey),
        });
      },

      resumeActiveMission: () => {
        const state = get();
        if (!state.activeMission) return;
        const currItem = state.activeMission.items[state.activeMission.currentIndex];
        set({
          activeView: 'practice',
          activeNodeId: currItem?.question.nodeId ?? state.activeMission.nodeId,
          remediationMistakeCode: state.activeMission.remediationCode,
        });
      },

      abandonActiveMission: () =>
        set({
          activeMission: null,
          activeView: 'skill_tree',
          activeNodeId: null,
          remediationMistakeCode: null,
        }),

      markMissionHintUsed: (itemId, isFullReveal) =>
        set((state) => {
          const mission = state.activeMission;
          if (!mission) return state;
          const idx = mission.items.findIndex((it) => it.itemId === itemId);
          if (idx === -1) return state;
          const item = mission.items[idx];
          if (item.status !== 'pending') return state;
          const nextItems = [...mission.items];
          nextItems[idx] = {
            ...item,
            usedHint: true,
            usedFullReveal: item.usedFullReveal || isFullReveal,
          };
          return {
            activeMission: {
              ...mission,
              items: nextItems,
            },
          };
        }),

      submitMissionAnswer: (input) => {
        const state = get();
        const mission = state.activeMission;
        if (!mission) {
          return {
            xpEarned: 0,
            coinsEarned: 0,
            comboCount: 0,
            transition: null,
            recoveredIndependently: false,
            duplicateBlocked: true,
          };
        }

        const idx = mission.items.findIndex((it) => it.itemId === input.itemId);
        if (idx === -1) {
          return {
            xpEarned: 0,
            coinsEarned: 0,
            comboCount: mission.comboCount ?? 0,
            transition: null,
            recoveredIndependently: false,
            duplicateBlocked: true,
          };
        }

        const item = mission.items[idx];
        // Idempotency guard: already resolved items cannot be re-submitted or re-rewarded
        if (item.status === 'correct' || item.status === 'reviewed') {
          return {
            xpEarned: 0,
            coinsEarned: 0,
            comboCount: mission.comboCount ?? 0,
            transition: null,
            recoveredIndependently: false,
            duplicateBlocked: true,
          };
        }

        const itemNodeId = item.question.nodeId;
        const prevNode = state.nodes[itemNodeId] ?? createInitialNodeProgress(itemNodeId);
        const nowIso = new Date().toISOString();

        if (!input.correct) {
          const isFirstMissOnItem = item.wrongAttempts === 0;
          const nextItems = [...mission.items];
          nextItems[idx] = {
            ...item,
            selectedOptionId: input.selectedOptionId ?? null,
            placedTileIds: input.placedTileIds ?? item.placedTileIds,
            wrongAttempts: item.wrongAttempts + 1,
            detectedMistakeCode: input.mistakeCode ?? item.detectedMistakeCode,
          };

          let nextNode = prevNode;
          let transition: PracticeOutcomeTransition | null = null;
          const nextLogs = [...state.mistakeLogs];

          // Record adaptive miss & mistake log only once per item (prevents spam/double-penalties)
          if (isFirstMissOnItem) {
            const evalRes = evaluateAdaptiveNodeUpdate(prevNode, false, item.usedFullReveal, false);
            nextNode = evalRes.next;
            transition = { ...evalRes.transition, xpEarned: 0 };

            if (input.mistakeCode) {
              nextLogs.unshift({
                id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
                code: input.mistakeCode,
                nodeId: itemNodeId,
                tier: item.question.tier,
                timestamp: nowIso,
                questionPromptEn: item.question.prompt.en,
                questionPromptZh: item.question.prompt.zh,
                studentAnswer: input.studentAnswer,
                canonicalLatex: item.question.canonicalLatex,
              });
            }
          }

          set({
            // Existing earned XP & Coins are NEVER reduced by mistakes!
            globalStreak: 0,
            nodes: {
              ...state.nodes,
              [itemNodeId]: nextNode,
            },
            mistakeLogs: nextLogs.slice(0, 200),
            activeMission: {
              ...mission,
              comboCount: 0,
              items: nextItems,
            },
          });

          return {
            xpEarned: 0,
            coinsEarned: 0,
            comboCount: 0,
            transition,
            recoveredIndependently: false,
            duplicateBlocked: false,
          };
        }

        // Correct answer!
        const isFirstAttemptIndependent =
          item.wrongAttempts === 0 && !item.usedHint && !item.usedFullReveal;
        const rawXp = computeQuestionXp({
          correct: true,
          wrongAttemptsBefore: item.wrongAttempts,
          usedHint: item.usedHint,
          usedFullReveal: item.usedFullReveal,
        });

        const rewardKey = `q:${mission.id}:${item.itemId}`;
        const { nextLedger: ledgerAfterXp, deltaXp } = claimIdempotentReward(
          state.rewardLedger ?? {},
          rewardKey,
          rawXp
        );

        // Live in-mission combo & Studio Coin reward (strictly idempotent via ledger)
        const nextCombo = isFirstAttemptIndependent ? (mission.comboCount ?? 0) + 1 : 0;
        const nextMaxCombo = Math.max(mission.maxCombo ?? 0, nextCombo);
        const baseCoins = item.usedFullReveal
          ? 0
          : isFirstAttemptIndependent
            ? COIN_RULES.FIRST_ATTEMPT_CORRECT
            : COIN_RULES.SUPPORTED_CORRECT;
        const comboBonusCoins = isFirstAttemptIndependent ? computeComboCoinBonus(nextCombo) : 0;
        const rawCoins = baseCoins + comboBonusCoins;

        const coinKey = `c:${mission.id}:${item.itemId}`;
        const { nextLedger, deltaXp: deltaCoins } = claimIdempotentReward(
          ledgerAfterXp,
          coinKey,
          rawCoins
        );

        // Check genuine mistake recovery: previous item needed support/retry AND this fresh related item was solved independently
        const prevItem = idx > 0 ? mission.items[idx - 1] : null;
        const recoveredIndependently = Boolean(
          isFirstAttemptIndependent &&
            prevItem &&
            (prevItem.wrongAttempts > 0 || prevItem.usedHint || prevItem.status === 'reviewed')
        );

        // Only update adaptive tier if this item didn't already log an adaptive miss
        let nextNode = prevNode;
        let transition: PracticeOutcomeTransition = {
          promotedTo: null,
          demotedTo: null,
          newlyMastered: false,
          xpEarned: deltaXp,
        };

        if (item.wrongAttempts === 0) {
          const evalRes = evaluateAdaptiveNodeUpdate(
            prevNode,
            true,
            item.usedFullReveal,
            isFirstAttemptIndependent
          );
          nextNode = evalRes.next;
          transition = {
            ...evalRes.transition,
            xpEarned: deltaXp,
          };
        } else if (!item.usedFullReveal) {
          nextNode = {
            ...prevNode,
            supportedCorrect: (prevNode.supportedCorrect ?? 0) + 1,
          };
        }

        const nextItems = [...mission.items];
        nextItems[idx] = {
          ...item,
          selectedOptionId: input.selectedOptionId ?? null,
          placedTileIds: input.placedTileIds ?? item.placedTileIds,
          status: 'correct',
          firstAttemptCorrect: isFirstAttemptIndependent,
          recoveredAfterSupport: recoveredIndependently,
          xpAwarded: deltaXp,
          coinsAwarded: deltaCoins,
        };

        const nextGlobalStreak = isFirstAttemptIndependent
          ? state.globalStreak + 1
          : state.globalStreak;
        const nextBestStreak = Math.max(state.bestStreak, nextGlobalStreak);

        const nextNodes = {
          ...state.nodes,
          [itemNodeId]: nextNode,
        };

        // Update today's Daily Quest counters cleanly
        const todayKey = mission.dailyDateKey ?? getHkDateKey();
        const prevDaily = ensureTodayProgress(state.dailyProgress, todayKey);
        const nextDaily: DailyProgressState = {
          ...prevDaily,
          independentSolvedToday:
            prevDaily.independentSolvedToday + (isFirstAttemptIndependent ? 1 : 0),
          dragDropSolvedToday:
            prevDaily.dragDropSolvedToday +
            (item.question.format === 'drag_drop' && !item.usedFullReveal ? 1 : 0),
          reviewSolvedToday:
            prevDaily.reviewSolvedToday +
            (mission.mode === 'review' && !item.usedFullReveal ? 1 : 0),
        };

        // Update live unlocks smoothly on independent evidence gains
        const metrics = computeEvidenceMetrics({
          nodes: nextNodes,
          completedMissions: state.completedMissions ?? [],
          sessionDates: state.sessionDates ?? [],
        });
        const achRes = evaluateAchievements(state.unlockedAchievements ?? {}, metrics, nowIso);
        const allUnlockedStudio = Array.from(
          new Set([
            ...DEFAULT_UNLOCKED_STUDIO,
            ...(state.purchasedStudioIds ?? []),
            ...evaluateUnlockedStudioIds(metrics),
          ])
        );
        const prevStudioSet = new Set(state.unlockedStudioIds ?? DEFAULT_UNLOCKED_STUDIO);
        const newlyUnlockedStudio = allUnlockedStudio.filter((id) => !prevStudioSet.has(id));

        // Boss Battle HP damage: each clean first-attempt/non-revealed Tier-5 solve deals 25 HP!
        const isBossMode = mission.mode === 'boss_battle';
        const bossDamageDealt =
          isBossMode && !item.usedFullReveal && item.wrongAttempts === 0
            ? BOSS_RULES.DAMAGE_PER_CLEAN_HIT
            : 0;
        const nextBossHp = isBossMode
          ? Math.max(0, (mission.bossHp ?? BOSS_RULES.MAX_HP) - bossDamageDealt)
          : mission.bossHp;

        // Wanted Trap Bounty progression (in Mistake Review missions targeting a remediationCode)
        let nextTrapBounties = state.trapBounties ?? {};
        let bountyHitRecorded = false;
        let bountyBonusXp = 0;
        let bountyBonusCoins = 0;
        let finalLedger = nextLedger;
        let bountyClearedCelebration: CelebrationPayload | null = null;

        if (
          mission.mode === 'review' &&
          mission.remediationCode &&
          isFirstAttemptIndependent
        ) {
          const bCode = mission.remediationCode;
          const prevBounty = nextTrapBounties[bCode] ?? {
            code: bCode,
            hits: 0,
            target: BOUNTY_RULES.TARGET_HITS,
            clearedAt: null,
            rewardClaimed: false,
          };
          if (!prevBounty.clearedAt) {
            bountyHitRecorded = true;
            const nextHits = Math.min(prevBounty.target, prevBounty.hits + 1);
            const justCleared = nextHits >= prevBounty.target;
            if (justCleared) {
              const bx = claimIdempotentReward(
                finalLedger,
                `bounty-xp:${bCode}`,
                BOUNTY_RULES.REWARD_XP
              );
              const bc = claimIdempotentReward(
                bx.nextLedger,
                `bounty-coin:${bCode}`,
                BOUNTY_RULES.REWARD_COINS
              );
              finalLedger = bc.nextLedger;
              bountyBonusXp = bx.deltaXp;
              bountyBonusCoins = bc.deltaXp;
              bountyClearedCelebration = {
                id: `bounty-${bCode}-${Date.now()}`,
                kind: 'bounty_cleared',
                title: {
                  en: `Wanted Trap Neutralized: ${bCode}!`,
                  zh: `已清除通緝陷阱：${bCode}！`,
                },
                subtitle: {
                  en: '3/3 independent bounty hits recorded in the Mistake Clinic.',
                  zh: '於錯題診所累積 3/3 獨立擊破，成功領取懸賞獎勵！',
                },
                xpDelta: bountyBonusXp,
                coinsDelta: bountyBonusCoins,
                intensity: 'burst',
              };
            }
            nextTrapBounties = {
              ...nextTrapBounties,
              [bCode]: {
                ...prevBounty,
                hits: nextHits,
                clearedAt: justCleared ? nowIso : null,
                rewardClaimed: justCleared ? true : prevBounty.rewardClaimed,
              },
            };
          }
        }

        const nextUnlockedTitles = Array.from(
          new Set([
            ...(state.unlockedTitles ?? ['foundation_explorer']),
            ...evaluateUnlockedTitles({
              nodes: nextNodes,
              completedMissions: state.completedMissions ?? [],
              defeatedBossNodes: state.defeatedBossNodes ?? [],
              spotTrapsCaught: state.spotTrapsCaught ?? 0,
              bountiesClearedCount: countClearedBounties(nextTrapBounties),
            }),
          ])
        );

        // Trigger celebratory toast (bounty cleared > 3x combo)
        const comboCelebration: CelebrationPayload | null =
          bountyClearedCelebration ??
          (nextCombo >= 3 && deltaCoins > 0
            ? {
                id: `combo-${Date.now()}`,
                kind: 'combo',
                title: {
                  en: `${nextCombo}× Clean Combo!`,
                  zh: `${nextCombo} 連擊！表現出色`,
                },
                subtitle: {
                  en: `${nextCombo} independent first-attempt solutions in a row.`,
                  zh: `連續 ${nextCombo} 題一次獨立答對。`,
                },
                xpDelta: deltaXp,
                coinsDelta: deltaCoins,
                intensity: nextCombo >= 5 ? 'burst' : 'subtle',
              }
            : state.celebration);

        set({
          xp: state.xp + deltaXp + bountyBonusXp,
          studioCoins: (state.studioCoins ?? 0) + deltaCoins + bountyBonusCoins,
          globalStreak: nextGlobalStreak,
          bestStreak: nextBestStreak,
          nodes: nextNodes,
          rewardLedger: finalLedger,
          dailyProgress: nextDaily,
          trapBounties: nextTrapBounties,
          unlockedTitles: nextUnlockedTitles,
          unlockedAchievements: achRes.nextUnlocked,
          unlockedStudioIds: allUnlockedStudio,
          celebration: comboCelebration,
          activeMission: {
            ...mission,
            comboCount: nextCombo,
            maxCombo: nextMaxCombo,
            coinsEarned: (mission.coinsEarned ?? 0) + deltaCoins + bountyBonusCoins,
            bossHp: nextBossHp,
            bossDefeated: isBossMode ? (nextBossHp ?? 100) <= 0 : mission.bossDefeated,
            items: nextItems,
            newlyUnlockedAchievements: Array.from(
              new Set([...mission.newlyUnlockedAchievements, ...achRes.newlyUnlocked])
            ),
            newlyUnlockedStudioItems: Array.from(
              new Set([...mission.newlyUnlockedStudioItems, ...newlyUnlockedStudio])
            ),
          },
        });

        return {
          xpEarned: deltaXp + bountyBonusXp,
          coinsEarned: deltaCoins + bountyBonusCoins,
          comboCount: nextCombo,
          bossDamageDealt,
          bountyHitRecorded,
          transition,
          recoveredIndependently,
          duplicateBlocked: false,
        };
      },

      markMissionItemReviewed: (itemId) =>
        set((state) => {
          const mission = state.activeMission;
          if (!mission) return state;
          const idx = mission.items.findIndex((it) => it.itemId === itemId);
          if (idx === -1) return state;
          const item = mission.items[idx];
          if (item.status !== 'pending') return state;

          const nextItems = [...mission.items];
          nextItems[idx] = {
            ...item,
            status: 'reviewed',
            usedFullReveal: true,
            xpAwarded: 0,
            coinsAwarded: 0,
          };

          return {
            activeMission: {
              ...mission,
              comboCount: 0,
              items: nextItems,
            },
          };
        }),

      advanceMissionItem: () => {
        const state = get();
        const mission = state.activeMission;
        if (!mission || mission.completedAt) return;

        const currentItem = mission.items[mission.currentIndex];
        if (!currentItem || currentItem.status === 'pending') return;

        const nextIdx = mission.currentIndex + 1;
        if (nextIdx < mission.targetCount) {
          const isDaily = mission.mode === 'daily_challenge';
          const isBoss = mission.mode === 'boss_battle';
          const dailyPlan =
            isDaily && mission.dailyDateKey
              ? getDailyChallengePlan(mission.dailyDateKey)
              : null;

          const nextNodeId: SkillNodeId =
            isDaily && mission.dailyPlanNodes?.[nextIdx]
              ? mission.dailyPlanNodes[nextIdx]
              : mission.nodeId;

          const latestTier = state.nodes[nextNodeId]?.currentTier ?? mission.startingTier;
          const needsRecovery =
            !isDaily &&
            !isBoss &&
            (currentItem.wrongAttempts > 0 ||
              currentItem.usedHint ||
              currentItem.status === 'reviewed');

          const nextTier: Tier = isBoss
            ? 5
            : isDaily
              ? (Math.max(2, Math.min(4, latestTier)) as Tier)
              : needsRecovery
                ? currentItem.question.tier
                : latestTier;

          const nextFormat: QuestionFormat =
            isDaily && dailyPlan
              ? dailyPlan.formats[nextIdx] ?? 'mc'
              : resolveItemFormat(mission.questionStyle ?? 'mc', nextIdx);

          const existingNext = mission.items[nextIdx];
          const nextItems = existingNext
            ? mission.items
            : [
                ...mission.items,
                makeMissionItem(mission.id, nextIdx, nextNodeId, nextTier, needsRecovery, nextFormat),
              ];

          set({
            activeNodeId: nextNodeId,
            activeMission: {
              ...mission,
              currentIndex: nextIdx,
              items: nextItems,
            },
          });
          return;
        }

        // All targetCount items are resolved -> Complete Mission idempotently!
        const nowIso = new Date().toISOString();
        const todayKey = mission.dailyDateKey ?? getHkDateKey();
        const isBoss = mission.mode === 'boss_battle';
        const bossDefeated = Boolean(isBoss && (mission.bossHp ?? BOSS_RULES.MAX_HP) <= 0);

        const bonusKey = `mission:${mission.id}`;
        const rawMissionXp = bossDefeated ? BOSS_RULES.VICTORY_XP : XP_RULES.MISSION_COMPLETE;
        const { nextLedger: ledgerAfterXp, deltaXp: bonusXp } = claimIdempotentReward(
          state.rewardLedger ?? {},
          bonusKey,
          rawMissionXp
        );

        const missionCoinBonusRaw = bossDefeated
          ? BOSS_RULES.VICTORY_COINS
          : mission.mode === 'daily_challenge'
            ? COIN_RULES.DAILY_CHALLENGE_COMPLETE
            : COIN_RULES.MISSION_COMPLETE;
        const coinBonusKey = `mission-coin:${mission.id}`;
        const { nextLedger: ledgerAfterCoin, deltaXp: missionBonusCoins } = claimIdempotentReward(
          ledgerAfterXp,
          coinBonusKey,
          missionCoinBonusRaw
        );

        // Update Hong Kong daily streak & 7-day check-in stamp card!
        const streakEval = evaluateDailyStreakOnActivity(
          state.dailyStreak ?? DEFAULT_DAILY_STREAK,
          todayKey
        );
        const stampKey = `stamp:${todayKey}`;
        const { nextLedger, deltaXp: stampCoins } = claimIdempotentReward(
          ledgerAfterCoin,
          stampKey,
          streakEval.stampBonusCoins
        );

        const totalMissionBonusCoins = missionBonusCoins + stampCoins;
        const independentCount = mission.items.filter((it) => it.firstAttemptCorrect).length;
        const supportedCount = mission.items.filter(
          (it) => it.status === 'correct' && !it.firstAttemptCorrect
        ).length;
        const recoveredCount = mission.items.filter((it) => it.recoveredAfterSupport).length;
        const itemXpSum = mission.items.reduce((sum, it) => sum + it.xpAwarded, 0);
        const totalMissionCoins = (mission.coinsEarned ?? 0) + totalMissionBonusCoins;

        const alreadyRecordedDigest = (state.completedMissions ?? []).some(
          (m) => m.id === mission.id
        );
        const nextCompletedMissions: CompletedMissionDigest[] = alreadyRecordedDigest
          ? state.completedMissions
          : [
              {
                id: mission.id,
                nodeId: mission.nodeId,
                mode: mission.mode,
                completedAt: nowIso,
                totalItems: mission.items.length,
                independentCount,
                supportedCount,
                recoveredCount,
                xpEarned: itemXpSum + bonusXp,
                coinsEarned: totalMissionCoins,
                maxCombo: mission.maxCombo ?? 0,
                bossDefeated,
              },
              ...(state.completedMissions ?? []),
            ].slice(0, 100);

        const nextSessionDates = Array.from(
          new Set([...(state.sessionDates ?? []), todayKey])
        );

        const prevDaily = ensureTodayProgress(state.dailyProgress, todayKey);
        const nextDaily: DailyProgressState = {
          ...prevDaily,
          missionsCompletedToday: prevDaily.missionsCompletedToday + (alreadyRecordedDigest ? 0 : 1),
          dailyChallengeCompleted:
            prevDaily.dailyChallengeCompleted || mission.mode === 'daily_challenge',
        };

        const nextDefeatedBosses = bossDefeated
          ? Array.from(new Set([...(state.defeatedBossNodes ?? []), mission.nodeId]))
          : state.defeatedBossNodes ?? [];

        // If Boss defeated (4+/5 clean Tier-5 solves = >=80%), ensure topic node reflects Mastered cleanly!
        let nextNodes = state.nodes;
        if (bossDefeated && !state.nodes[mission.nodeId]?.mastered) {
          const prevNode = state.nodes[mission.nodeId];
          nextNodes = {
            ...state.nodes,
            [mission.nodeId]: {
              ...prevNode,
              mastered: true,
              masteredAt: prevNode.masteredAt ?? nowIso,
            },
          };
        }

        const metrics = computeEvidenceMetrics({
          nodes: nextNodes,
          completedMissions: nextCompletedMissions,
          sessionDates: nextSessionDates,
        });
        const achRes = evaluateAchievements(state.unlockedAchievements ?? {}, metrics, nowIso);
        const allUnlockedStudio = Array.from(
          new Set([
            ...DEFAULT_UNLOCKED_STUDIO,
            ...(state.purchasedStudioIds ?? []),
            ...evaluateUnlockedStudioIds(metrics),
          ])
        );
        const prevStudioSet = new Set(state.unlockedStudioIds ?? DEFAULT_UNLOCKED_STUDIO);
        const newlyUnlockedStudio = allUnlockedStudio.filter((id) => !prevStudioSet.has(id));

        const nextUnlockedTitles = Array.from(
          new Set([
            ...(state.unlockedTitles ?? ['foundation_explorer']),
            ...evaluateUnlockedTitles({
              nodes: nextNodes,
              completedMissions: nextCompletedMissions,
              defeatedBossNodes: nextDefeatedBosses,
              spotTrapsCaught: state.spotTrapsCaught ?? 0,
              bountiesClearedCount: countClearedBounties(state.trapBounties),
            }),
          ])
        );

        const bossDef = TOPIC_BOSS_MAP[mission.nodeId];
        const completionCelebration: CelebrationPayload = bossDefeated
          ? {
              id: `boss-win-${mission.id}`,
              kind: 'boss_victory',
              title: {
                en: `Boss Defeated: ${bossDef.name.en}!`,
                zh: `擊敗第 5 層守關者：${bossDef.name.zh}！`,
              },
              subtitle: {
                en: 'Tier-5 Mastery Gate cleared at ≥80% accuracy.',
                zh: '成功以 ≥80% 準確率通過第 5 層精通考核！',
              },
              xpDelta: bonusXp,
              coinsDelta: totalMissionBonusCoins,
              intensity: 'burst',
            }
          : {
              id: `complete-${mission.id}`,
              kind: streakEval.streakIncremented ? 'daily_streak' : 'mission_complete',
              title:
                mission.mode === 'daily_challenge'
                  ? { en: 'Daily DSE Blitz Cleared!', zh: '完成今日 DSE 每日挑戰！' }
                  : streakEval.streakIncremented
                    ? {
                        en: `Mission Complete · Day ${streakEval.next.currentStreak} Streak!`,
                        zh: `任務完成・連續學習第 ${streakEval.next.currentStreak} 日！`,
                      }
                    : { en: 'Short Mission Complete!', zh: '順利完成小任務！' },
              subtitle: streakEval.shieldUsed
                ? {
                    en: 'Your Streak Shield automatically saved your daily streak!',
                    zh: '連勝保護盾已自動為你保住連續學習紀錄！',
                  }
                : streakEval.stampBonusCoins > 0
                  ? {
                      en: `Day ${streakEval.stampDayAwarded} Check-In Bonus Chest unlocked!`,
                      zh: `解鎖第 ${streakEval.stampDayAwarded} 日打卡獎勵寶箱！`,
                    }
                  : {
                      en: `${independentCount}/${mission.items.length} solved independently on first try.`,
                      zh: `${independentCount}/${mission.items.length} 題首次獨立答對。`,
                    },
              xpDelta: bonusXp,
              coinsDelta: totalMissionBonusCoins,
              intensity: 'burst',
            };

        set({
          xp: state.xp + bonusXp,
          studioCoins: (state.studioCoins ?? 0) + totalMissionBonusCoins,
          nodes: nextNodes,
          rewardLedger: nextLedger,
          completedMissions: nextCompletedMissions,
          sessionDates: nextSessionDates,
          dailyStreak: streakEval.next,
          dailyProgress: nextDaily,
          defeatedBossNodes: nextDefeatedBosses,
          unlockedTitles: nextUnlockedTitles,
          unlockedAchievements: achRes.nextUnlocked,
          unlockedStudioIds: allUnlockedStudio,
          celebration: completionCelebration,
          activeMission: {
            ...mission,
            completedAt: nowIso,
            completionBonusAwarded: true,
            coinsEarned: totalMissionCoins,
            bossDefeated,
            newlyUnlockedAchievements: Array.from(
              new Set([...mission.newlyUnlockedAchievements, ...achRes.newlyUnlocked])
            ),
            newlyUnlockedStudioItems: Array.from(
              new Set([...mission.newlyUnlockedStudioItems, ...newlyUnlockedStudio])
            ),
          },
        });
      },

      recordSpotTrapCatch: ({ trapId, mistakeCode, firstTry }) => {
        const state = get();
        const nowIso = new Date().toISOString();
        const todayKey = getHkDateKey();
        const rawXp = firstTry
          ? SPOT_TRAP_RULES.PER_CATCH_XP
          : Math.round(SPOT_TRAP_RULES.PER_CATCH_XP / 2);
        const rawCoins = firstTry
          ? SPOT_TRAP_RULES.PER_CATCH_COINS
          : Math.round(SPOT_TRAP_RULES.PER_CATCH_COINS / 2);

        const xpRes = claimIdempotentReward(state.rewardLedger ?? {}, `trap-xp:${trapId}`, rawXp);
        const coinRes = claimIdempotentReward(xpRes.nextLedger, `trap-coin:${trapId}`, rawCoins);
        let finalLedger = coinRes.nextLedger;
        let bonusXp = 0;
        let bonusCoins = 0;
        let bountyCleared = false;
        let nextTrapBounties = state.trapBounties ?? {};
        let nextCelebration = state.celebration;

        // If this trap matches any logged mistake pattern, advance its Wanted Trap Bounty!
        const hasMistakeLog = state.mistakeLogs.some((m) => m.code === mistakeCode);
        if (hasMistakeLog && xpRes.deltaXp > 0) {
          const prevBounty = nextTrapBounties[mistakeCode] ?? {
            code: mistakeCode,
            hits: 0,
            target: BOUNTY_RULES.TARGET_HITS,
            clearedAt: null,
            rewardClaimed: false,
          };
          if (!prevBounty.clearedAt) {
            const nextHits = Math.min(prevBounty.target, prevBounty.hits + 1);
            bountyCleared = nextHits >= prevBounty.target;
            if (bountyCleared) {
              const bx = claimIdempotentReward(
                finalLedger,
                `bounty-xp:${mistakeCode}`,
                BOUNTY_RULES.REWARD_XP
              );
              const bc = claimIdempotentReward(
                bx.nextLedger,
                `bounty-coin:${mistakeCode}`,
                BOUNTY_RULES.REWARD_COINS
              );
              finalLedger = bc.nextLedger;
              bonusXp = bx.deltaXp;
              bonusCoins = bc.deltaXp;
              nextCelebration = {
                id: `bounty-${mistakeCode}-${Date.now()}`,
                kind: 'bounty_cleared',
                title: {
                  en: `Wanted Trap Neutralized: ${mistakeCode}!`,
                  zh: `已清除通緝陷阱：${mistakeCode}！`,
                },
                subtitle: {
                  en: 'Caught in Spot the Trap — 3/3 bounty hits completed!',
                  zh: '於「捉錯處」成功揪出陷阱，達成 3/3 懸賞！',
                },
                xpDelta: bonusXp,
                coinsDelta: bonusCoins,
                intensity: 'burst',
              };
            }
            nextTrapBounties = {
              ...nextTrapBounties,
              [mistakeCode]: {
                ...prevBounty,
                hits: nextHits,
                clearedAt: bountyCleared ? nowIso : null,
                rewardClaimed: bountyCleared ? true : prevBounty.rewardClaimed,
              },
            };
          }
        }

        const nextCaught = (state.spotTrapsCaught ?? 0) + (xpRes.deltaXp > 0 ? 1 : 0);
        const prevDaily = ensureTodayProgress(state.dailyProgress, todayKey);
        const nextDaily: DailyProgressState = {
          ...prevDaily,
          dragDropSolvedToday: prevDaily.dragDropSolvedToday + (xpRes.deltaXp > 0 ? 1 : 0),
          independentSolvedToday:
            prevDaily.independentSolvedToday + (xpRes.deltaXp > 0 && firstTry ? 1 : 0),
        };

        const nextUnlockedTitles = Array.from(
          new Set([
            ...(state.unlockedTitles ?? ['foundation_explorer']),
            ...evaluateUnlockedTitles({
              nodes: state.nodes,
              completedMissions: state.completedMissions ?? [],
              defeatedBossNodes: state.defeatedBossNodes ?? [],
              spotTrapsCaught: nextCaught,
              bountiesClearedCount: countClearedBounties(nextTrapBounties),
            }),
          ])
        );

        set({
          xp: state.xp + xpRes.deltaXp + bonusXp,
          studioCoins: (state.studioCoins ?? 0) + coinRes.deltaXp + bonusCoins,
          rewardLedger: finalLedger,
          spotTrapsCaught: nextCaught,
          dailyProgress: nextDaily,
          trapBounties: nextTrapBounties,
          unlockedTitles: nextUnlockedTitles,
          celebration: nextCelebration,
        });

        return {
          xpEarned: xpRes.deltaXp + bonusXp,
          coinsEarned: coinRes.deltaXp + bonusCoins,
          bountyCleared,
        };
      },

      completeSpotTrapSet: (setId, caughtCount) => {
        const state = get();
        const todayKey = getHkDateKey();
        const xpRes = claimIdempotentReward(
          state.rewardLedger ?? {},
          `trapset-xp:${setId}`,
          SPOT_TRAP_RULES.SET_COMPLETE_XP
        );
        const coinRes = claimIdempotentReward(
          xpRes.nextLedger,
          `trapset-coin:${setId}`,
          SPOT_TRAP_RULES.SET_COMPLETE_COINS
        );
        const streakEval = evaluateDailyStreakOnActivity(
          state.dailyStreak ?? DEFAULT_DAILY_STREAK,
          todayKey
        );
        const stampRes = claimIdempotentReward(
          coinRes.nextLedger,
          `stamp:${todayKey}`,
          streakEval.stampBonusCoins
        );

        const totalCoins = coinRes.deltaXp + stampRes.deltaXp;

        set({
          xp: state.xp + xpRes.deltaXp,
          studioCoins: (state.studioCoins ?? 0) + totalCoins,
          rewardLedger: stampRes.nextLedger,
          dailyStreak: streakEval.next,
          sessionDates: Array.from(new Set([...(state.sessionDates ?? []), todayKey])),
          celebration:
            xpRes.deltaXp > 0 || totalCoins > 0
              ? {
                  id: `trapset-${setId}`,
                  kind: 'mission_complete',
                  title: {
                    en: `Spot the Trap Cleared (${caughtCount}/${SPOT_TRAP_RULES.ROUNDS_PER_SET})!`,
                    zh: `「捉錯處」完成（${caughtCount}/${SPOT_TRAP_RULES.ROUNDS_PER_SET} 題一次識破）！`,
                  },
                  subtitle: {
                    en: 'Spotting classic Paper 2 traps sharpens exam accuracy.',
                    zh: '識破常見卷二陷阱有助減少不必要失分。',
                  },
                  xpDelta: xpRes.deltaXp,
                  coinsDelta: totalCoins,
                  intensity: 'burst',
                }
              : state.celebration,
        });

        return { xpEarned: xpRes.deltaXp, coinsEarned: totalCoins };
      },

      claimDailyQuest: (questId) => {
        const state = get();
        const def = DAILY_QUEST_MAP[questId];
        if (!def) return { claimed: false, coinsDelta: 0, xpDelta: 0 };

        const todayKey = getHkDateKey();
        const daily = ensureTodayProgress(state.dailyProgress, todayKey);
        if (daily.claimedQuestIds.includes(questId)) {
          return { claimed: false, coinsDelta: 0, xpDelta: 0 };
        }
        if (def.getCurrent(daily) < def.target) {
          return { claimed: false, coinsDelta: 0, xpDelta: 0 };
        }

        const xpKey = `quest-xp:${todayKey}:${questId}`;
        const coinKey = `quest-coin:${todayKey}:${questId}`;
        const { nextLedger: l1, deltaXp } = claimIdempotentReward(
          state.rewardLedger ?? {},
          xpKey,
          def.rewardXp
        );
        const { nextLedger, deltaXp: coinsDelta } = claimIdempotentReward(
          l1,
          coinKey,
          def.rewardCoins
        );

        set({
          xp: state.xp + deltaXp,
          studioCoins: (state.studioCoins ?? 0) + coinsDelta,
          rewardLedger: nextLedger,
          dailyProgress: {
            ...daily,
            claimedQuestIds: [...daily.claimedQuestIds, questId],
          },
          celebration: {
            id: `quest-${todayKey}-${questId}`,
            kind: 'quest_claim',
            title: {
              en: `Daily Quest Claimed: ${def.title.en}`,
              zh: `已領取每日懸賞：${def.title.zh}`,
            },
            subtitle: {
              en: 'Spend your Studio Coins in My Studio or save up for a Streak Shield!',
              zh: '可於「我的研習室」兌換港式擺設或連勝保護盾！',
            },
            xpDelta: deltaXp,
            coinsDelta,
            intensity: 'burst',
          },
        });

        return { claimed: true, coinsDelta, xpDelta: deltaXp };
      },

      purchaseStudioItem: (itemId) => {
        const state = get();
        const def = STUDIO_ITEM_MAP[itemId];
        if (!def || !def.coinCost) return false;

        const alreadyOwned =
          (state.purchasedStudioIds ?? []).includes(itemId) ||
          (state.unlockedStudioIds ?? []).includes(itemId);
        if (alreadyOwned) return false;

        const currentCoins = state.studioCoins ?? 0;
        if (currentCoins < def.coinCost) return false;

        const nextPurchased = Array.from(new Set([...(state.purchasedStudioIds ?? []), itemId]));
        const nextUnlocked = Array.from(new Set([...(state.unlockedStudioIds ?? []), itemId]));

        set({
          studioCoins: currentCoins - def.coinCost,
          purchasedStudioIds: nextPurchased,
          unlockedStudioIds: nextUnlocked,
          equippedStudio: {
            ...(state.equippedStudio ?? DEFAULT_STUDIO_EQUIPPED),
            [def.slot]: itemId,
          },
          celebration: {
            id: `shop-${itemId}-${Date.now()}`,
            kind: 'shop_unlock',
            title: {
              en: `Unlocked & Equipped: ${def.name.en}`,
              zh: `已解鎖並裝備：${def.name.zh}`,
            },
            subtitle: {
              en: 'Your personalised mathematical studio has been upgraded!',
              zh: '你的個人數學研習室已換上新佈置！',
            },
            intensity: 'burst',
          },
        });

        return true;
      },

      purchaseStreakShield: () => {
        const state = get();
        const streak = state.dailyStreak ?? DEFAULT_DAILY_STREAK;
        if (streak.streakShields >= COIN_RULES.MAX_STREAK_SHIELDS) return false;
        const currentCoins = state.studioCoins ?? 0;
        if (currentCoins < COIN_RULES.STREAK_SHIELD_PRICE) return false;

        set({
          studioCoins: currentCoins - COIN_RULES.STREAK_SHIELD_PRICE,
          dailyStreak: {
            ...streak,
            streakShields: streak.streakShields + 1,
          },
          celebration: {
            id: `shield-${Date.now()}`,
            kind: 'shop_unlock',
            title: {
              en: 'Streak Shield Equipped!',
              zh: '已獲得連勝保護盾！',
            },
            subtitle: {
              en: 'Automatically protects your daily streak if you miss 1 busy school day.',
              zh: '即使偶爾忙碌漏溫一天，亦會自動保住你的連續學習紀錄。',
            },
            intensity: 'subtle',
          },
        });
        return true;
      },

      equipStudioItem: (slot, itemId) =>
        set((state) => {
          const def = STUDIO_ITEM_MAP[itemId];
          if (!def || def.slot !== slot) return state;
          const unlockedSet = new Set([
            ...(state.unlockedStudioIds ?? DEFAULT_UNLOCKED_STUDIO),
            ...(state.purchasedStudioIds ?? []),
          ]);
          if (!def.isDefault && !unlockedSet.has(itemId)) return state;
          return {
            equippedStudio: {
              ...(state.equippedStudio ?? DEFAULT_STUDIO_EQUIPPED),
              [slot]: itemId,
            },
          };
        }),

      equipTitle: (titleId) =>
        set((state) => {
          const def = HKDSE_TITLE_MAP[titleId];
          if (!def) return state;
          const unlocked = new Set(state.unlockedTitles ?? ['foundation_explorer']);
          if (!def.isDefault && !unlocked.has(titleId)) return state;
          return { equippedTitle: titleId };
        }),

      completeDiagnostic: (nodeId, selfRating, placedTier, mistakes) =>
        set((state) => {
          const prev = state.nodes[nodeId] ?? createInitialNodeProgress(nodeId);
          const now = new Date().toISOString();
          const newLogs: MistakeLogEntry[] = mistakes.map((m, idx) => ({
            id: `diag-${Date.now()}-${idx}`,
            code: m.code,
            nodeId,
            tier: m.tier,
            timestamp: now,
            questionPromptEn: m.promptEn,
            questionPromptZh: m.promptZh,
            studentAnswer: m.studentAnswer,
            canonicalLatex: m.canonicalLatex,
          }));

          // Idempotent one-time diagnostic completion XP per node
          const { nextLedger, deltaXp } = claimIdempotentReward(
            state.rewardLedger ?? {},
            `diag:${nodeId}`,
            XP_RULES.MISSION_COMPLETE
          );

          return {
            xp: state.xp + deltaXp,
            rewardLedger: nextLedger,
            nodes: {
              ...state.nodes,
              [nodeId]: {
                ...prev,
                diagnosticCompleted: true,
                selfRating,
                diagnosticPlacementTier: placedTier,
                currentTier: placedTier,
                highestTierReached: Math.max(prev.highestTierReached, placedTier) as Tier,
                consecutiveCorrect: 0,
                consecutiveWrong: 0,
              },
            },
            mistakeLogs: [...newLogs, ...state.mistakeLogs].slice(0, 200),
          };
        }),

      recordPracticeAttempt: (input) => {
        const state = get();
        const prev = state.nodes[input.nodeId] ?? createInitialNodeProgress(input.nodeId);
        const { next, transition } = evaluateAdaptiveNodeUpdate(
          prev,
          input.correct,
          input.usedFullReveal
        );

        const cleanCorrect = input.correct && !input.usedFullReveal;
        const nextGlobalStreak = cleanCorrect ? state.globalStreak + 1 : 0;
        const nextBestStreak = Math.max(state.bestStreak, nextGlobalStreak);

        const nextLogs = [...state.mistakeLogs];
        if (!input.correct && input.mistakeCode) {
          nextLogs.unshift({
            id: `err-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            code: input.mistakeCode,
            nodeId: input.nodeId,
            tier: input.tier,
            timestamp: new Date().toISOString(),
            questionPromptEn: input.questionPromptEn,
            questionPromptZh: input.questionPromptZh,
            studentAnswer: input.studentAnswer,
            canonicalLatex: input.canonicalLatex,
          });
        }

        set({
          xp: state.xp + transition.xpEarned,
          globalStreak: nextGlobalStreak,
          bestStreak: nextBestStreak,
          nodes: {
            ...state.nodes,
            [input.nodeId]: next,
          },
          mistakeLogs: nextLogs.slice(0, 200),
        });

        return transition;
      },

      updateAiConfig: (partial) =>
        set((state) => ({
          aiConfig: {
            ...state.aiConfig,
            ...partial,
          },
        })),

      exportSnapshotJson: () => {
        const state = get();
        const metrics = computeEvidenceMetrics({
          nodes: state.nodes,
          completedMissions: state.completedMissions ?? [],
          sessionDates: state.sessionDates ?? [],
        });
        const snapshot = {
          schemaVersion: STORE_SCHEMA_VERSION,
          exportedAt: new Date().toISOString(),
          curriculum: 'HKDSE Mathematics (Compulsory Part - Foundation Topics)',
          language: state.language,
          summary: {
            practiceXp: state.xp,
            studioCoins: state.studioCoins ?? 0,
            dailyStreak: state.dailyStreak?.currentStreak ?? 0,
            bestDailyStreak: state.dailyStreak?.bestDailyStreak ?? 0,
            completedMissions: metrics.completedMissionsCount,
            totalIndependentCorrect: metrics.totalIndependentCorrect,
            masteredNodes: metrics.masteredNodesCount,
            defeatedBosses: state.defeatedBossNodes?.length ?? 0,
            spotTrapsCaught: state.spotTrapsCaught ?? 0,
            bountiesCleared: countClearedBounties(state.trapBounties),
            equippedTitle: state.equippedTitle ?? 'foundation_explorer',
            totalNodes: SYLLABUS_NODES.length,
            totalMistakeLogs: state.mistakeLogs.length,
            unlockedAchievements: Object.keys(state.unlockedAchievements ?? {}),
          },
          nodes: state.nodes,
          completedMissions: state.completedMissions,
          mistakeLogs: state.mistakeLogs,
        };
        return JSON.stringify(snapshot, null, 2);
      },

      resetAllProgress: () =>
        set((state) => ({
          activeView: 'skill_tree',
          activeNodeId: null,
          remediationMistakeCode: null,
          activeMission: null,
          xp: 0,
          studioCoins: 0,
          globalStreak: 0,
          bestStreak: 0,
          nodes: createInitialNodesMap(),
          mistakeLogs: [],
          completedMissions: [],
          rewardLedger: {},
          sessionDates: [],
          unlockedAchievements: {},
          unlockedStudioIds: [...DEFAULT_UNLOCKED_STUDIO],
          purchasedStudioIds: [],
          equippedStudio: { ...DEFAULT_STUDIO_EQUIPPED },
          dailyStreak: { ...DEFAULT_DAILY_STREAK },
          dailyProgress: createFreshDailyProgress(),
          defeatedBossNodes: [],
          spotTrapsCaught: 0,
          trapBounties: {},
          unlockedTitles: ['foundation_explorer'],
          equippedTitle: 'foundation_explorer',
          celebration: null,
          // Preserve language, scaffolds, and accessibility preferences on progress reset
          language: state.language,
          scaffolds: state.scaffolds ?? DEFAULT_SCAFFOLDS,
          preferences: state.preferences ?? DEFAULT_PREFERENCES,
        })),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        schemaVersion: STORE_SCHEMA_VERSION,
        language: state.language,
        xp: state.xp,
        studioCoins: state.studioCoins,
        globalStreak: state.globalStreak,
        bestStreak: state.bestStreak,
        nodes: state.nodes,
        mistakeLogs: state.mistakeLogs,
        aiConfig: state.aiConfig,
        scaffolds: state.scaffolds,
        preferences: state.preferences,
        activeMission: state.activeMission,
        completedMissions: state.completedMissions,
        rewardLedger: state.rewardLedger,
        sessionDates: state.sessionDates,
        unlockedAchievements: state.unlockedAchievements,
        unlockedStudioIds: state.unlockedStudioIds,
        purchasedStudioIds: state.purchasedStudioIds,
        equippedStudio: state.equippedStudio,
        dailyStreak: state.dailyStreak,
        dailyProgress: state.dailyProgress,
        defeatedBossNodes: state.defeatedBossNodes,
        spotTrapsCaught: state.spotTrapsCaught,
        trapBounties: state.trapBounties,
        unlockedTitles: state.unlockedTitles,
        equippedTitle: state.equippedTitle,
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<LearningStoreState> | undefined) ?? {};
        const mergedNodes = createInitialNodesMap();
        if (persisted.nodes && typeof persisted.nodes === 'object') {
          for (const node of SYLLABUS_NODES) {
            const existing = persisted.nodes[node.id];
            if (existing) {
              mergedNodes[node.id] = {
                ...mergedNodes[node.id],
                ...existing,
                independentCorrect: existing.independentCorrect ?? existing.totalCorrect ?? 0,
                supportedCorrect: existing.supportedCorrect ?? 0,
              };
            }
          }
        }

        const mergedCompleted = Array.isArray(persisted.completedMissions)
          ? persisted.completedMissions
          : [];
        const mergedDates = Array.isArray(persisted.sessionDates) ? persisted.sessionDates : [];
        const mergedPurchased = Array.isArray(persisted.purchasedStudioIds)
          ? persisted.purchasedStudioIds
          : [];
        const mergedBosses = Array.isArray(persisted.defeatedBossNodes)
          ? persisted.defeatedBossNodes
          : [];
        const mergedTrapsCaught =
          typeof persisted.spotTrapsCaught === 'number' ? persisted.spotTrapsCaught : 0;
        const mergedBounties =
          persisted.trapBounties && typeof persisted.trapBounties === 'object'
            ? persisted.trapBounties
            : {};

        const metrics = computeEvidenceMetrics({
          nodes: mergedNodes,
          completedMissions: mergedCompleted,
          sessionDates: mergedDates,
        });
        const evaluatedStudioIds = Array.from(
          new Set([
            ...DEFAULT_UNLOCKED_STUDIO,
            ...(Array.isArray(persisted.unlockedStudioIds) ? persisted.unlockedStudioIds : []),
            ...mergedPurchased,
            ...evaluateUnlockedStudioIds(metrics),
          ])
        );
        const evaluatedTitles = Array.from(
          new Set([
            'foundation_explorer' as HkdseTitleId,
            ...(Array.isArray(persisted.unlockedTitles) ? persisted.unlockedTitles : []),
            ...evaluateUnlockedTitles({
              nodes: mergedNodes,
              completedMissions: mergedCompleted,
              defeatedBossNodes: mergedBosses,
              spotTrapsCaught: mergedTrapsCaught,
              bountiesClearedCount: countClearedBounties(mergedBounties),
            }),
          ])
        );

        const todayKey = getHkDateKey();

        return {
          ...currentState,
          ...persisted,
          schemaVersion: STORE_SCHEMA_VERSION,
          studioCoins: typeof persisted.studioCoins === 'number' ? persisted.studioCoins : 0,
          nodes: mergedNodes,
          scaffolds: {
            ...DEFAULT_SCAFFOLDS,
            ...(persisted.scaffolds ?? {}),
          },
          preferences: {
            ...DEFAULT_PREFERENCES,
            ...(persisted.preferences ?? {}),
          },
          aiConfig: {
            ...DEFAULT_AI_CONFIG,
            ...(persisted.aiConfig ?? {}),
          },
          completedMissions: mergedCompleted,
          rewardLedger:
            persisted.rewardLedger && typeof persisted.rewardLedger === 'object'
              ? persisted.rewardLedger
              : {},
          sessionDates: mergedDates,
          unlockedAchievements:
            persisted.unlockedAchievements && typeof persisted.unlockedAchievements === 'object'
              ? persisted.unlockedAchievements
              : {},
          purchasedStudioIds: mergedPurchased,
          unlockedStudioIds: evaluatedStudioIds,
          equippedStudio: {
            ...DEFAULT_STUDIO_EQUIPPED,
            ...(persisted.equippedStudio ?? {}),
          },
          dailyStreak: {
            ...DEFAULT_DAILY_STREAK,
            ...(persisted.dailyStreak ?? {}),
          },
          dailyProgress: ensureTodayProgress(persisted.dailyProgress, todayKey),
          defeatedBossNodes: mergedBosses,
          spotTrapsCaught: mergedTrapsCaught,
          trapBounties: mergedBounties,
          unlockedTitles: evaluatedTitles,
          equippedTitle:
            persisted.equippedTitle && evaluatedTitles.includes(persisted.equippedTitle)
              ? persisted.equippedTitle
              : 'foundation_explorer',
          celebration: null,
          storageNotice: detectedStorageWarning,
        };
      },
    }
  )
);
