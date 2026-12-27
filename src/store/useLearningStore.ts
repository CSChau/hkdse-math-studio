import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  AiTutorConfig,
  AppView,
  ClampedDiagnosticTier,
  Language,
  LearnerScaffolds,
  MistakeCode,
  MistakeLogEntry,
  NodeProgress,
  SelfRating,
  SkillNodeId,
  Tier,
} from '../types';
import { SYLLABUS_NODES } from '../data/syllabus';

export const STORAGE_KEY = 'hkdse-math-adaptive-journey-v1';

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

export interface LearningStoreState {
  language: Language;
  activeView: AppView;
  activeNodeId: SkillNodeId | null;
  remediationMistakeCode: MistakeCode | null;
  xp: number;
  globalStreak: number;
  bestStreak: number;
  nodes: Record<SkillNodeId, NodeProgress>;
  mistakeLogs: MistakeLogEntry[];
  aiConfig: AiTutorConfig;
  scaffolds: LearnerScaffolds;

  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  toggleScaffold: (key: keyof LearnerScaffolds) => void;
  navigateToSkillTree: () => void;
  navigateToMistakeClinic: () => void;
  openDiagnostic: (nodeId: SkillNodeId) => void;
  openPractice: (nodeId: SkillNodeId, remediationCode?: MistakeCode | null) => void;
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

/**
 * Pure adaptive tier transition evaluator reused by both the Zustand store
 * and automated unit tests (Phase 2 adaptiveRouter delegates/aligns with this).
 */
export function evaluateAdaptiveNodeUpdate(
  prev: NodeProgress,
  correct: boolean,
  usedFullReveal: boolean
): { next: NodeProgress; transition: PracticeOutcomeTransition } {
  const cleanCorrect = correct && !usedFullReveal;
  const totalAttempts = prev.totalAttempts + 1;
  const totalCorrect = prev.totalCorrect + (cleanCorrect ? 1 : 0);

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

  const highestTierReached = (Math.max(prev.highestTierReached, currentTier) as Tier);

  // Strict Mastery Rule: Tier 5 >= 80% accuracy with minimum 5 Tier-5 questions
  const meetsMastery = tier5Attempts >= 5 && tier5Correct / tier5Attempts >= 0.8;
  const newlyMastered = !prev.mastered && meetsMastery;
  const mastered = prev.mastered || meetsMastery;
  const masteredAt = newlyMastered ? new Date().toISOString() : prev.masteredAt;

  const baseXp = cleanCorrect ? 15 + prev.currentTier * 5 : correct ? 5 : 2;
  const bonusXp = (promotedTo ? 25 : 0) + (newlyMastered ? 100 : 0);

  return {
    next: {
      ...prev,
      currentTier,
      highestTierReached,
      consecutiveCorrect,
      consecutiveWrong,
      totalAttempts,
      totalCorrect,
      tier5Attempts,
      tier5Correct,
      mastered,
      masteredAt,
    },
    transition: {
      promotedTo,
      demotedTo,
      newlyMastered,
      xpEarned: baseXp + bonusXp,
    },
  };
}

export const useLearningStore = create<LearningStoreState>()(
  persist(
    (set, get) => ({
      language: 'en',
      activeView: 'skill_tree',
      activeNodeId: null,
      remediationMistakeCode: null,
      xp: 0,
      globalStreak: 0,
      bestStreak: 0,
      nodes: createInitialNodesMap(),
      mistakeLogs: [],
      aiConfig: DEFAULT_AI_CONFIG,
      scaffolds: DEFAULT_SCAFFOLDS,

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

      openDiagnostic: (nodeId) =>
        set({
          activeView: 'diagnostic',
          activeNodeId: nodeId,
          remediationMistakeCode: null,
        }),

      openPractice: (nodeId, remediationCode = null) =>
        set({
          activeView: 'practice',
          activeNodeId: nodeId,
          remediationMistakeCode: remediationCode,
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

          return {
            xp: state.xp + 30,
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
        const snapshot = {
          schemaVersion: '1.0',
          exportedAt: new Date().toISOString(),
          curriculum: 'HKDSE Mathematics (Compulsory Part - Foundation Topics)',
          language: state.language,
          summary: {
            xp: state.xp,
            globalStreak: state.globalStreak,
            bestStreak: state.bestStreak,
            masteredNodes: Object.values(state.nodes).filter((n) => n.mastered).length,
            totalNodes: SYLLABUS_NODES.length,
            totalMistakeLogs: state.mistakeLogs.length,
          },
          nodes: state.nodes,
          mistakeLogs: state.mistakeLogs,
        };
        return JSON.stringify(snapshot, null, 2);
      },

      resetAllProgress: () =>
        set((state) => ({
          activeView: 'skill_tree',
          activeNodeId: null,
          remediationMistakeCode: null,
          xp: 0,
          globalStreak: 0,
          bestStreak: 0,
          nodes: createInitialNodesMap(),
          mistakeLogs: [],
          // Preserve language and learner-diversity scaffold preferences on progress reset
          language: state.language,
          scaffolds: state.scaffolds ?? DEFAULT_SCAFFOLDS,
        })),
    }),
    {
      name: STORAGE_KEY,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        language: state.language,
        xp: state.xp,
        globalStreak: state.globalStreak,
        bestStreak: state.bestStreak,
        nodes: state.nodes,
        mistakeLogs: state.mistakeLogs,
        aiConfig: state.aiConfig,
        scaffolds: state.scaffolds,
      }),
      merge: (persistedState, currentState) => {
        const persisted = (persistedState as Partial<LearningStoreState> | undefined) ?? {};
        return {
          ...currentState,
          ...persisted,
          nodes: {
            ...createInitialNodesMap(),
            ...(persisted.nodes ?? {}),
          },
          scaffolds: {
            ...DEFAULT_SCAFFOLDS,
            ...(persisted.scaffolds ?? {}),
          },
          aiConfig: {
            ...DEFAULT_AI_CONFIG,
            ...(persisted.aiConfig ?? {}),
          },
        };
      },
    }
  )
);
