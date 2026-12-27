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

export type QuestionFormat = 'mc' | 'short_input';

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

export type AppView = 'skill_tree' | 'diagnostic' | 'practice' | 'mistake_clinic';
