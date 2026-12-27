import type { Language } from '../types';

export interface Dictionary {
  appName: string;
  appTagline: string;
  navSkillTree: string;
  navMistakeClinic: string;
  navSettingsExport: string;
  xpLabel: string;
  streakLabel: string;
  masteredCountLabel: string;
  foundationBadge: string;
  skillTreeTitle: string;
  skillTreeSubtitle: string;
  syllabusGuardrailTitle: string;
  syllabusGuardrailBody: string;
  statusNotStarted: string;
  statusInProgress: string;
  statusMastered: string;
  tierLabel: string;
  accuracyLabel: string;
  tier5GateLabel: string;
  startDiagnostic: string;
  continuePractice: string;
  masteryReview: string;
  retakeDiagnostic: string;
  backToTree: string;
  diagnosticTitle: string;
  diagnosticIntro: string;
  selfRatingTitle: string;
  selfRatingSubtitle: string;
  rating1Title: string;
  rating1Desc: string;
  rating2Title: string;
  rating2Desc: string;
  rating3Title: string;
  rating3Desc: string;
  beginDiagnosticBtn: string;
  diagnosticProgress: string;
  diagnosticClampingNote: string;
  diagnosticCompleteTitle: string;
  diagnosticPlacedAt: string;
  diagnosticNeverSkipNote: string;
  enterPracticeBtn: string;
  practiceTitle: string;
  questionFormatMC: string;
  questionFormatInput: string;
  submitAnswer: string;
  tryAgainForm: string;
  nextQuestion: string;
  livePreviewLabel: string;
  inputLabel: string;
  formCheckBannerTitle: string;
  correctBannerTitle: string;
  incorrectBannerTitle: string;
  invalidSyntaxTitle: string;
  promotedBanner: string;
  demotedBanner: string;
  masteredBanner: string;
  socraticHeader: string;
  hintLevel1Btn: string;
  hintLevel2Btn: string;
  hintLevel3Btn: string;
  hintLevel1Tag: string;
  hintLevel2Tag: string;
  hintLevel3Tag: string;
  fullRevealWarning: string;
  tutorSourceOffline: string;
  tutorSourceAi: string;
  tutorLoading: string;
  detectedMistakeLabel: string;
  mistakeClinicTitle: string;
  mistakeClinicSubtitle: string;
  mistakeClinicEmptyTitle: string;
  mistakeClinicEmptyDesc: string;
  topMistakesHeading: string;
  recentLogsHeading: string;
  occurrencesUnit: string;
  drillThisNode: string;
  allTaxonomyHeading: string;
  filterAllNodes: string;
  settingsTitle: string;
  settingsSubtitle: string;
  aiSectionTitle: string;
  aiSectionDesc: string;
  aiEnabledLabel: string;
  aiProviderLabel: string;
  aiApiKeyLabel: string;
  aiEndpointLabel: string;
  aiModelLabel: string;
  aiOfflineNote: string;
  teacherExportTitle: string;
  teacherExportDesc: string;
  exportJsonBtn: string;
  copyJsonBtn: string;
  copiedSuccess: string;
  resetProgressBtn: string;
  resetConfirmText: string;
  confirmResetBtn: string;
  cancelBtn: string;
  closeBtn: string;
  saveSettingsBtn: string;
  settingsSaved: string;
  remediationBanner: string;
  exitRemediation: string;
  streakToPromote: string;
  masteryRuleShort: string;
}

const EN: Dictionary = {
  appName: 'HKDSE Math Studio',
  appTagline: 'Compulsory Part · Foundation Topics Adaptive Journey',
  navSkillTree: 'Skill Tree',
  navMistakeClinic: 'Mistake Clinic',
  navSettingsExport: 'Tutor & Export',
  xpLabel: 'XP',
  streakLabel: 'Streak',
  masteredCountLabel: 'Mastered',
  foundationBadge: 'HKDSE Foundation Scope Only',
  skillTreeTitle: 'Foundation Learning Map',
  skillTreeSubtitle:
    'Master all 8 HKDSE Compulsory Part Foundation pillars—including Coordinate Geometry & Linear Inequalities—from Tier 1 mechanics to Tier 5 Paper 2 synthesis.',
  syllabusGuardrailTitle: 'Strict Syllabus Guardrail Active',
  syllabusGuardrailBody:
    'Excludes all Non-Foundation topics (complex numbers, circles & loci, quadratic inequalities, linear programming, completing the square, rational indices, logarithms, and polynomial HCF/LCM).',
  statusNotStarted: 'Diagnostic Ready',
  statusInProgress: 'Active',
  statusMastered: 'Mastered',
  tierLabel: 'Tier',
  accuracyLabel: 'Accuracy',
  tier5GateLabel: 'Tier 5 Mastery Gate',
  startDiagnostic: 'Start Diagnostic',
  continuePractice: 'Continue Practice',
  masteryReview: 'Mastery Review',
  retakeDiagnostic: 'Re-diagnose',
  backToTree: 'Back to Skill Tree',
  diagnosticTitle: 'Adaptive Placement Diagnostic',
  diagnosticIntro:
    'Answer 3 quick adaptive questions to pinpoint your starting tier cleanly between Tier 1 and Tier 4.',
  selfRatingTitle: 'How confident do you feel in this topic?',
  selfRatingSubtitle: 'Your choice sets the starting question only—your answers determine final placement.',
  rating1Title: '1 · Beginner',
  rating1Desc: 'Start at Tier 1 with foundational recall and single-step rules.',
  rating2Title: '2 · Developing',
  rating2Desc: 'Start at Tier 2 with standard two-step Foundation problems.',
  rating3Title: '3 · Confident',
  rating3Desc: 'Start at Tier 3 with multi-step manipulation and exam traps.',
  beginDiagnosticBtn: 'Begin 3-Question Diagnostic',
  diagnosticProgress: 'Diagnostic Question',
  diagnosticClampingNote: 'Clamped adaptive step: max ±1 tier per item, final placement in Tiers 1–4.',
  diagnosticCompleteTitle: 'Diagnostic Placement Complete',
  diagnosticPlacedAt: 'Placed at Tier',
  diagnosticNeverSkipNote:
    'Placements are strictly clamped within Tiers 1–4 so every learner proves Tier 5 mastery (≥80% across ≥5 questions).',
  enterPracticeBtn: 'Enter Practice Arena',
  practiceTitle: 'Adaptive Practice Arena',
  questionFormatMC: 'Paper 2 MC',
  questionFormatInput: 'Short Math Input',
  submitAnswer: 'Check Answer',
  tryAgainForm: 'Revise Form & Resubmit',
  nextQuestion: 'Next Question',
  livePreviewLabel: 'Live Math Preview',
  inputLabel: 'Your Mathematical Answer',
  formCheckBannerTitle: 'Correct Value — Check Required Form!',
  correctBannerTitle: 'Spot On!',
  incorrectBannerTitle: 'Not Quite — Let’s Diagnose It',
  invalidSyntaxTitle: 'Check Your Math Syntax',
  promotedBanner: 'Tier Promoted! Moving up to Tier',
  demotedBanner: 'Recalibrating to Tier',
  masteredBanner: 'Skill Node Mastered! You cleared Tier 5 with ≥80% accuracy.',
  socraticHeader: 'Socratic Math Tutor',
  hintLevel1Btn: 'Level 1: Conceptual Nudge',
  hintLevel2Btn: 'Level 2: Targeted Error Check',
  hintLevel3Btn: 'Level 3: Worked Step-by-Step',
  hintLevel1Tag: 'Nudge',
  hintLevel2Tag: 'Error Check',
  hintLevel3Tag: 'Worked Steps',
  fullRevealWarning: 'Opening Level 3 shows the full solution steps and pauses promotion streak for this item.',
  tutorSourceOffline: 'Offline Deterministic Tutor',
  tutorSourceAi: 'AI Socratic Tutor (Strict KaTeX JSON)',
  tutorLoading: 'Generating Socratic guidance...',
  detectedMistakeLabel: 'Detected Pattern',
  mistakeClinicTitle: 'Mistake Clinic & 40-Code Taxonomy',
  mistakeClinicSubtitle:
    'Review your recurring error patterns mapped across all 8 Foundation topics and launch targeted Paper 2 drills.',
  mistakeClinicEmptyTitle: 'No Logged Mistakes Yet',
  mistakeClinicEmptyDesc:
    'Complete diagnostics or practice items to populate personalized mistake analytics. You can still browse all 40 HKDSE Foundation error patterns below.',
  topMistakesHeading: 'Your Top Mistake Patterns',
  recentLogsHeading: 'Recent Mistake Log',
  occurrencesUnit: 'hits',
  drillThisNode: 'Practice Targeted Node',
  allTaxonomyHeading: 'Complete 40-Code Mistake Reference',
  filterAllNodes: 'All 8 Topics',
  settingsTitle: 'Tutor Settings & Teacher Export',
  settingsSubtitle:
    'Configure an optional external LLM key or export/reset saved student progress.',
  aiSectionTitle: 'Optional AI Socratic Adapter',
  aiSectionDesc:
    'The app works 100% offline with our deterministic 40-code Socratic tutor. Optionally connect a Gemini or OpenAI-compatible API key for custom phrasing.',
  aiEnabledLabel: 'Enable External AI Tutor (auto-falls back offline on error)',
  aiProviderLabel: 'Provider Format',
  aiApiKeyLabel: 'API Key (stored locally in browser only)',
  aiEndpointLabel: 'Endpoint URL',
  aiModelLabel: 'Model Name',
  aiOfflineNote: 'Strict double-escaped KaTeX JSON schema validation protects every AI response.',
  teacherExportTitle: 'Student Progress Snapshot & Reset',
  teacherExportDesc:
    'Export a complete JSON record of tier placements, Tier-5 mastery progress, streaks, and mistake-code logs for teacher inspection.',
  exportJsonBtn: 'Download JSON Report',
  copyJsonBtn: 'Copy JSON',
  copiedSuccess: 'Copied to clipboard!',
  resetProgressBtn: 'Reset All Progress',
  resetConfirmText: 'This clears all tier placements, XP, streaks, and mistake logs on this browser. Continue?',
  confirmResetBtn: 'Yes, Reset Everything',
  cancelBtn: 'Cancel',
  closeBtn: 'Close',
  saveSettingsBtn: 'Save Tutor Settings',
  settingsSaved: 'Saved!',
  remediationBanner: 'Mistake Clinic Targeted Drill',
  exitRemediation: 'Return to Clinic',
  streakToPromote: 'Clean Streak to Promote',
  masteryRuleShort: 'Mastery: Tier 5 ≥80% (min 5 Qs)',
};

const ZH: Dictionary = {
  appName: 'HKDSE 數學自適應研習室',
  appTagline: '必修部分・基礎課題自適應學習旅程',
  navSkillTree: '技能樹',
  navMistakeClinic: '錯題診所',
  navSettingsExport: '導師與匯出',
  xpLabel: '經驗值',
  streakLabel: '連勝',
  masteredCountLabel: '已精通',
  foundationBadge: '嚴格限定 HKDSE 基礎課題',
  skillTreeTitle: '基礎課題技能地圖',
  skillTreeSubtitle:
    '循序掌握 8 大 HKDSE 數學必修基礎課題（涵蓋直線坐標幾何與一元一次不等式），由第 1 層基本運算穩步邁向第 5 層卷二綜合題。',
  syllabusGuardrailTitle: '已啟用嚴格課程護欄',
  syllabusGuardrailBody:
    '嚴格排除所有非基礎課題（複數、圓的方程與軌跡、二次不等式、線性規劃、配方法、有理數指數、對數及多項式 HCF/LCM）。',
  statusNotStarted: '待進行診斷',
  statusInProgress: '學習中',
  statusMastered: '已精通',
  tierLabel: '層級',
  accuracyLabel: '準確率',
  tier5GateLabel: '第 5 層精通門檻',
  startDiagnostic: '開始定位診斷',
  continuePractice: '繼續自適應練習',
  masteryReview: '精通重溫',
  retakeDiagnostic: '重新診斷',
  backToTree: '返回技能樹',
  diagnosticTitle: '自適應分層診斷',
  diagnosticIntro:
    '完成 3 題動態難度診斷題，精準將起始層級定位於第 1 至第 4 層之間。',
  selfRatingTitle: '你對這個課題的信心程度如何？',
  selfRatingSubtitle: '自評只決定首題起點，最終定位完全取決於你的作答表現。',
  rating1Title: '1 · 初學入門',
  rating1Desc: '由第 1 層起步，從核心概念與單步運算開始熱身。',
  rating2Title: '2 · 穩步發展',
  rating2Desc: '由第 2 層起步，練習標準兩步基礎題型。',
  rating3Title: '3 · 充滿信心',
  rating3Desc: '由第 3 層起步，挑戰多步運算與常見公開試陷阱。',
  beginDiagnosticBtn: '開始 3 題定位診斷',
  diagnosticProgress: '診斷題目',
  diagnosticClampingNote: '安全鉗制規則：每題最多升降 1 層，最終定位嚴格限於第 1 至第 4 層。',
  diagnosticCompleteTitle: '診斷定位完成',
  diagnosticPlacedAt: '建議起始層級：第',
  diagnosticNeverSkipNote:
    '診斷定位嚴格限制於第 1–4 層，確保每位同學均須通過第 5 層實戰（最少 5 題且準確率 ≥ 80%）方獲精通認證。',
  enterPracticeBtn: '進入練習場',
  practiceTitle: '自適應練習場',
  questionFormatMC: '卷二多項選擇題',
  questionFormatInput: '短答題（數學輸入）',
  submitAnswer: '核對答案',
  tryAgainForm: '修正格式並重交',
  nextQuestion: '下一題',
  livePreviewLabel: '即時數學預覽',
  inputLabel: '輸入你的答案（除特別註明須準確至三位有效數字外，請以準確值作答）',
  formCheckBannerTitle: '數值正確——請檢查指定表達形式！',
  correctBannerTitle: '完全正確！',
  incorrectBannerTitle: '尚差一點——一起診斷錯處',
  invalidSyntaxTitle: '請檢查數學輸入語法',
  promotedBanner: '層級晉升！進入第',
  demotedBanner: '穩固基礎，調整至第',
  masteredBanner: '恭喜精通本課題！你已以 ≥ 80% 準確率通過第 5 層考驗。',
  socraticHeader: '蘇格拉底式數學導師',
  hintLevel1Btn: '第 1 層：概念輕提示',
  hintLevel2Btn: '第 2 層：針對性錯處檢查',
  hintLevel3Btn: '第 3 層：完整分步詳解',
  hintLevel1Tag: '概念提示',
  hintLevel2Tag: '錯處核查',
  hintLevel3Tag: '分步詳解',
  fullRevealWarning: '開啟第 3 層詳解會顯示完整步驟，且本題不會計入晉級連勝次數。',
  tutorSourceOffline: '離線確定性導師',
  tutorSourceAi: 'AI 蘇格拉底導師（嚴格 KaTeX JSON）',
  tutorLoading: '正在生成蘇格拉底引導⋯⋯',
  detectedMistakeLabel: '偵測錯誤模式',
  mistakeClinicTitle: '錯題診所與 40 項錯誤分類庫',
  mistakeClinicSubtitle:
    '追蹤你在 8 大基礎課題中最常出現的錯誤代碼，即時啟動針對性卷二補救練習。',
  mistakeClinicEmptyTitle: '暫未有錯題記錄',
  mistakeClinicEmptyDesc:
    '完成診斷或練習後，這裡會自動分析你的高頻錯誤模式。你亦可以先瀏覽下方全部 40 項 HKDSE 基礎錯誤清單。',
  topMistakesHeading: '最高頻錯誤模式',
  recentLogsHeading: '最近錯題記錄',
  occurrencesUnit: '次',
  drillThisNode: '針對練習此課題',
  allTaxonomyHeading: '完整 40 項 HKDSE 基礎錯誤分類參考',
  filterAllNodes: '全部 8 個課題',
  settingsTitle: '導師設定與教師匯出',
  settingsSubtitle: '選配外部 AI 金鑰，或匯出／重設本地儲存的學習進度。',
  aiSectionTitle: '選配外部 AI 導師介面',
  aiSectionDesc:
    '本系統內置 40 項錯誤分類離線蘇格拉底導師，無需金鑰即可 100% 離線使用。如有需要亦可連接 Gemini 或 OpenAI 相容 API。',
  aiEnabledLabel: '啟用外部 AI 導師（失敗時自動切換離線模式）',
  aiProviderLabel: 'API 供應商格式',
  aiApiKeyLabel: 'API 金鑰（僅存於本地瀏覽器）',
  aiEndpointLabel: 'API 網址 (Endpoint)',
  aiModelLabel: '模型名稱',
  aiOfflineNote: '所有 AI 回覆均經過雙重轉義 KaTeX JSON 結構嚴格校驗，杜絕公式亂碼。',
  teacherExportTitle: '學習進度 JSON 匯出與重設',
  teacherExportDesc:
    '匯出完整的層級定位、第 5 層精通進度、連勝紀錄與錯題代碼日誌，方便教師檢視。',
  exportJsonBtn: '下載 JSON 報告',
  copyJsonBtn: '複製 JSON',
  copiedSuccess: '已複製到剪貼簿！',
  resetProgressBtn: '重設全部進度',
  resetConfirmText: '此操作將清除此瀏覽器內所有層級定位、經驗值、連勝及錯題紀錄，確定繼續？',
  confirmResetBtn: '確認全部重設',
  cancelBtn: '取消',
  closeBtn: '關閉',
  saveSettingsBtn: '儲存導師設定',
  settingsSaved: '已儲存！',
  remediationBanner: '錯題診所針對補救練習',
  exitRemediation: '返回錯題診所',
  streakToPromote: '晉級所需淨連勝',
  masteryRuleShort: '精通條件：第 5 層 ≥80%（最少 5 題）',
};

export const I18N: Record<Language, Dictionary> = {
  en: EN,
  zh: ZH,
};

export function t(lang: Language): Dictionary {
  return I18N[lang];
}
