export type Language = 'en' | 'zh';

export interface BilingualText {
  en: string;
  zh: string;
}

export type SkillNodeId =
  | 'indices_subject'
  | 'factorization_percent'
  | 'quadratic_equations'
  | 'functions_graphs'
  | 'polynomials'
  | 'variations'
  | 'coordinate_geometry'
  | 'inequalities';

export type Tier = 1 | 2 | 3 | 4 | 5;
export type ClampedDiagnosticTier = 1 | 2 | 3 | 4;
export type SelfRating = 1 | 2 | 3;

export type QuestionFormat = 'mc' | 'short_input' | 'drag_drop';

export interface DragDropTile {
  id: string;
  latex: string;
  label?: BilingualText;
  mistakeCode?: MistakeCode;
}

export interface DragDropSlot {
  id: string;
  /** Optional prefix shown before the slot (e.g., "x =" or "(") */
  prefixLatex?: string;
  /** Optional suffix shown after the slot (e.g., ")" or "%") */
  suffixLatex?: string;
  /** Optional bilingual label above/beside the slot */
  label?: BilingualText;
  /** Accepted tile IDs for this slot (or group) */
  acceptedTileIds: string[];
  /** Slots sharing the same group key can accept their required tiles in any order (e.g. factor pairs / quadratic roots) */
  orderInsensitiveGroup?: string;
}

export interface DragDropSpec {
  instruction: BilingualText;
  /** Layout style: inline equation row, vertical fraction (numerator / denominator), or labeled rows */
  layout: 'inline' | 'fraction' | 'labeled_rows';
  slots: DragDropSlot[];
  tiles: DragDropTile[];
}

export type ExpectedAnswerType =
  | 'numeric'
  | 'expression'
  | 'equation_subject'
  | 'roots_set'
  | 'coordinate';

export type RequiredForm =
  | 'none'
  | 'positive_indices'
  | 'subject_isolated'
  | 'fully_factorized'
  | 'expanded_polynomial'
  | 'simplified_numeric'
  | 'percentage';

export type MistakeCode =
  | 'IND-01' | 'IND-02' | 'IND-03' | 'IND-04' | 'IND-05'
  | 'FAC-01' | 'FAC-02' | 'FAC-03' | 'FAC-04' | 'FAC-05'
  | 'QUD-01' | 'QUD-02' | 'QUD-03' | 'QUD-04' | 'QUD-05'
  | 'FUN-01' | 'FUN-02' | 'FUN-03' | 'FUN-04' | 'FUN-05'
  | 'PLY-01' | 'PLY-02' | 'PLY-03' | 'PLY-04' | 'PLY-05'
  | 'VAR-01' | 'VAR-02' | 'VAR-03' | 'VAR-04' | 'VAR-05'
  | 'COO-01' | 'COO-02' | 'COO-03' | 'COO-04' | 'COO-05'
  | 'INQ-01' | 'INQ-02' | 'INQ-03' | 'INQ-04' | 'INQ-05';

export interface MistakeDefinition {
  code: MistakeCode;
  nodeId: SkillNodeId;
  enLabel: string;
  zhLabel: string;
  enDescription: string;
  zhDescription: string;
  socraticPrompt: BilingualText;
  remediationTip: BilingualText;
  examplePitfallLatex: string;
}

export interface SyllabusTierDescriptor {
  tier: Tier;
  title: BilingualText;
  focus: BilingualText;
}

export interface SyllabusNode {
  id: SkillNodeId;
  order: number;
  codePrefix: string;
  title: BilingualText;
  shortTitle: BilingualText;
  subtitle: BilingualText;
  foundationTopics: BilingualText[];
  excludedNonFoundation: BilingualText[];
  tiers: SyllabusTierDescriptor[];
  prerequisites: SkillNodeId[];
  accentColor: string;
}

export interface McOption {
  id: string;
  latex: string;
  label?: BilingualText;
  isCorrect: boolean;
  mistakeCode?: MistakeCode;
}

export interface StatementItem {
  roman: 'I' | 'II' | 'III';
  text: BilingualText;
}

export interface QuadraticParabolaDiagramSpec {
  kind: 'quadratic_parabola';
  /** Quadratic curve in vertex form y = a(x - h)^2 + k */
  a: number;
  h: number;
  k: number;
  equationLatex: string;
  hideNumericTicks?: boolean;
  showVertex?: boolean;
  vertexLabel?: string;
  xIntercepts?: [number, number];
  yIntercept?: number;
  horizontalLineY?: number;
  horizontalLinePoints?: Array<{ x: number; y: number; label: string }>;
  shadeTriangle?: boolean;
}

export interface StraightLineSpec {
  /** Line in general form A*x + B*y + C = 0 */
  A: number;
  B: number;
  C: number;
  label?: string;
  color?: string;
  dashed?: boolean;
}

export interface StraightLineDiagramSpec {
  kind: 'straight_line';
  lines: StraightLineSpec[];
  equationBadgeLatex?: string;
  hideNumericTicks?: boolean;
  points?: Array<{ x: number; y: number; label: string; color?: string }>;
  shadePolygon?: Array<[number, number]>;
}

export interface NumberLineDiagramSpec {
  kind: 'number_line';
  rays?: Array<{
    bound: number;
    dir: 'left' | 'right';
    inclusive: boolean;
  }>;
  interval?: {
    left: number;
    right: number;
    leftInclusive: boolean;
    rightInclusive: boolean;
  };
  captionLatex?: string;
}

export type GraphDiagramSpec =
  | QuadraticParabolaDiagramSpec
  | StraightLineDiagramSpec
  | NumberLineDiagramSpec;

export interface ShortInputWrongPattern {
  expr: string;
  mistakeCode: MistakeCode;
  note?: BilingualText;
}

export interface QuestionSpec {
  id: string;
  templateId: string;
  seedKey: string;
  nodeId: SkillNodeId;
  tier: Tier;
  format: QuestionFormat;
  topicTag: BilingualText;
  prompt: BilingualText;
  statements?: StatementItem[];
  diagram?: GraphDiagramSpec;
  inputPlaceholder?: BilingualText;
  inputHint?: BilingualText;
  options?: McOption[];
  dragDrop?: DragDropSpec;
  answerType: ExpectedAnswerType;
  canonicalAnswer: string;
  canonicalLatex: string;
  requiredForm: RequiredForm;
  subjectVariable?: string;
  expectedFactorCount?: number;
  variables?: string[];
  domainPositiveVars?: string[];
  wrongPatterns?: ShortInputWrongPattern[];
  defaultMistakeCode: MistakeCode;
  conceptualNudge: BilingualText;
  checkpointPrompt: BilingualText;
  workedSteps: BilingualText[];
}

export type GradeStatus = 'correct' | 'wrong_form' | 'incorrect' | 'invalid_syntax';

export interface GradeResult {
  status: GradeStatus;
  layer1Equivalent: boolean;
  layer2FormValid: boolean;
  detectedMistakeCode: MistakeCode | null;
  feedback: BilingualText;
  formDetail?: BilingualText;
}

export interface DiagnosticRecord {
  questionIndex: number;
  tier: Tier;
  correct: boolean;
  mistakeCode: MistakeCode | null;
  nextTier: Tier;
}

export interface NodeProgress {
  nodeId: SkillNodeId;
  diagnosticCompleted: boolean;
  selfRating: SelfRating | null;
  diagnosticPlacementTier: ClampedDiagnosticTier | null;
  currentTier: Tier;
  highestTierReached: Tier;
  consecutiveCorrect: number;
  consecutiveWrong: number;
  totalAttempts: number;
  totalCorrect: number;
  /** Independent first-attempt correct answers (separate from Practice XP) */
  independentCorrect?: number;
  /** Answers completed after a hint or retry */
  supportedCorrect?: number;
  tier5Attempts: number;
  tier5Correct: number;
  mastered: boolean;
  masteredAt: string | null;
}

export interface MistakeLogEntry {
  id: string;
  code: MistakeCode;
  nodeId: SkillNodeId;
  tier: Tier;
  timestamp: string;
  questionPromptEn: string;
  questionPromptZh: string;
  studentAnswer: string;
  canonicalLatex: string;
}

export interface AiTutorConfig {
  enabled: boolean;
  provider: 'gemini' | 'openai_compatible';
  apiKey: string;
  endpoint: string;
  model: string;
}

export interface SocraticTutorPayload {
  level: 1 | 2 | 3;
  source: 'offline' | 'ai';
  mistakeCode: MistakeCode | null;
  title: BilingualText;
  prompt: BilingualText;
  checkStep?: BilingualText;
  workedSteps?: BilingualText[];
  encouragement: BilingualText;
  schemaNote?: string;
}

export interface LearnerScaffolds {
  showDualTermPeek: boolean;
  showFormulaDrawer: boolean;
}

export type MobileQuestionStyle = 'mixed' | 'mc' | 'drag_drop';

export interface AccessibilityPreferences {
  reducedMotion: boolean;
  soundEnabled: boolean;
  defaultMissionLength: 3 | 5 | 8;
  questionStyle?: MobileQuestionStyle;
}

export type MissionMode = 'practice' | 'review' | 'daily_challenge' | 'boss_battle';

export interface MissionItemRecord {
  itemId: string;
  question: QuestionSpec;
  selectedOptionId: string | null;
  /** Placed tile IDs keyed by slotId for drag_drop questions */
  placedTileIds?: Record<string, string | null>;
  wrongAttempts: number;
  usedHint: boolean;
  usedFullReveal: boolean;
  status: 'pending' | 'correct' | 'reviewed';
  firstAttemptCorrect: boolean;
  /** True when solved independently immediately after a supported/missed item in the same mission */
  recoveredAfterSupport: boolean;
  detectedMistakeCode: MistakeCode | null;
  xpAwarded: number;
  coinsAwarded?: number;
  isRecoveryCheck?: boolean;
}

export interface MissionSession {
  id: string;
  nodeId: SkillNodeId;
  mode: MissionMode;
  targetCount: number;
  startingTier: Tier;
  currentIndex: number;
  items: MissionItemRecord[];
  startedAt: string;
  completedAt: string | null;
  remediationCode: MistakeCode | null;
  completionBonusAwarded: boolean;
  newlyUnlockedAchievements: AchievementId[];
  newlyUnlockedStudioItems: string[];
  /** Live consecutive independent correct count inside this mission */
  comboCount?: number;
  maxCombo?: number;
  coinsEarned?: number;
  /** Answer interaction style chosen for this mission ('mc' | 'drag_drop' | 'mixed') */
  questionStyle?: MobileQuestionStyle;
  /** For daily_challenge mode: HK calendar date YYYY-MM-DD and rotating topic list */
  dailyDateKey?: string;
  dailyPlanNodes?: SkillNodeId[];
  /** For boss_battle mode: Boss HP starts at 100, each clean hit deals 25 dmg (4/5 = 80% defeats boss) */
  bossHp?: number;
  bossMaxHp?: number;
  bossDefeated?: boolean;
}

export interface CompletedMissionDigest {
  id: string;
  nodeId: SkillNodeId;
  mode: MissionMode;
  completedAt: string;
  totalItems: number;
  independentCount: number;
  supportedCount: number;
  recoveredCount: number;
  xpEarned: number;
  coinsEarned?: number;
  maxCombo?: number;
  bossDefeated?: boolean;
}

export type DailyQuestId =
  | 'daily_challenge'
  | 'independent_three'
  | 'tile_or_clinic';

export interface DailyProgressState {
  dateKey: string;
  missionsCompletedToday: number;
  dailyChallengeCompleted: boolean;
  independentSolvedToday: number;
  dragDropSolvedToday: number;
  reviewSolvedToday: number;
  claimedQuestIds: DailyQuestId[];
}

export interface DailyStreakState {
  currentStreak: number;
  bestDailyStreak: number;
  lastActiveDateKey: string | null;
  /** Weekly stamp progress 0..7 (resets after claiming Day 7 chest) */
  weeklyStamps: number;
  /** Last date a stamp was awarded */
  lastStampDateKey: string | null;
  /** Shield protects 1 missed day automatically */
  streakShields: number;
  /** Date when shield last auto-saved a streak (for friendly notice) */
  lastShieldSavedDateKey: string | null;
}

export interface TrapBountyProgress {
  code: MistakeCode;
  hits: number;
  target: number;
  clearedAt: string | null;
  rewardClaimed: boolean;
}

export type HkdseTitleId =
  | 'foundation_explorer'
  | 'sign_flip_guardian'
  | 'zero_root_hunter'
  | 'fx50_tactician'
  | 'comeback_specialist'
  | 'trap_detector'
  | 'bounty_hunter'
  | 'boss_slayer';

export interface SpotTrapStep {
  lineNumber: number;
  latex: string;
  note?: BilingualText;
  isTrap: boolean;
  validReason?: BilingualText;
}

export interface SpotTrapQuestion {
  id: string;
  seedKey: string;
  nodeId: SkillNodeId;
  mistakeCode: MistakeCode;
  prompt: BilingualText;
  steps: SpotTrapStep[];
  trapLineNumber: number;
  correctedStepLatex: string;
  explanation: BilingualText;
}

export interface CelebrationPayload {
  id: string;
  kind:
    | 'combo'
    | 'quest_claim'
    | 'mission_complete'
    | 'daily_streak'
    | 'shop_unlock'
    | 'boss_victory'
    | 'bounty_cleared';
  title: BilingualText;
  subtitle?: BilingualText;
  xpDelta?: number;
  coinsDelta?: number;
  intensity: 'subtle' | 'burst';
}

export type StudioSlot = 'desk' | 'lamp' | 'companion' | 'poster';

export interface StudioEquipState {
  desk: string;
  lamp: string;
  companion: string;
  poster: string;
}

export type AchievementId =
  | 'first_mission'
  | 'first_recovery'
  | 'first_review_mission'
  | 'three_sessions'
  | 'ten_independent';

export type AppView =
  | 'skill_tree'
  | 'diagnostic'
  | 'practice'
  | 'mistake_clinic'
  | 'studio'
  | 'spot_trap';
