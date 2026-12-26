import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Sparkles,
  Stethoscope,
  XCircle,
} from 'lucide-react';
import { SYLLABUS_NODE_MAP } from '../data/syllabus';
import { MISTAKE_MAP } from '../data/mistakeTaxonomy';
import { t } from '../data/i18n';
import {
  useLearningStore,
  type PracticeOutcomeTransition,
} from '../store/useLearningStore';
import {
  getMasteryGateStatus,
  pickPracticeFormat,
  PROMOTION_STREAK_REQUIRED,
} from '../engine/adaptiveRouter';
import { sharedQuestionEngine } from '../engine/questionEngine';
import { gradeMcSelection, gradeShortInput } from '../engine/grader';
import { rawInputToLatexPreview } from '../engine/mathUtils';
import type {
  GradeResult,
  QuestionFormat,
  QuestionSpec,
  SkillNodeId,
} from '../types';
import { MathExpression, MathText } from './MathText';
import { SocraticHintPanel } from './SocraticHintPanel';

interface PracticeArenaProps {
  nodeId: SkillNodeId;
}

const MATH_KEYPAD_TOKENS = ['x', 'y', 'a', 'b', 'm', 'n', '^', '/', '(', ')', 'sqrt(', '-', ','];

export const PracticeArena: React.FC<PracticeArenaProps> = ({ nodeId }) => {
  const language = useLearningStore((s) => s.language);
  const progress = useLearningStore((s) => s.nodes[nodeId]);
  const remediationCode = useLearningStore((s) => s.remediationMistakeCode);
  const navigateToSkillTree = useLearningStore((s) => s.navigateToSkillTree);
  const navigateToMistakeClinic = useLearningStore((s) => s.navigateToMistakeClinic);
  const recordPracticeAttempt = useLearningStore((s) => s.recordPracticeAttempt);

  const node = SYLLABUS_NODE_MAP[nodeId];
  const dict = t(language);
  const tierDescriptor = node.tiers[progress.currentTier - 1];
  const masteryStatus = getMasteryGateStatus(progress);

  const [formatPref, setFormatPref] = useState<'auto' | QuestionFormat>('auto');
  const [sessionIndex, setSessionIndex] = useState(0);
  const [question, setQuestion] = useState<QuestionSpec>(() =>
    sharedQuestionEngine.nextQuestion(
      nodeId,
      progress.currentTier,
      pickPracticeFormat(progress.currentTier, 0)
    )
  );
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [attemptRecorded, setAttemptRecorded] = useState(false);
  const [usedFullReveal, setUsedFullReveal] = useState(false);
  const [autoHintLevel, setAutoHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [transition, setTransition] = useState<PracticeOutcomeTransition | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);

  const loadNextQuestion = (overrideFormat?: 'auto' | QuestionFormat) => {
    const latestTier = useLearningStore.getState().nodes[nodeId].currentTier;
    const nextIdx = sessionIndex + 1;
    const pref = overrideFormat ?? formatPref;
    const fmt = pickPracticeFormat(
      latestTier,
      nextIdx,
      pref === 'auto' ? undefined : pref
    );
    const nextQ = sharedQuestionEngine.nextQuestion(nodeId, latestTier, fmt);
    setSessionIndex(nextIdx);
    setQuestion(nextQ);
    setSelectedOption(null);
    setInputValue('');
    setGradeResult(null);
    setAttemptRecorded(false);
    setUsedFullReveal(false);
    setAutoHintLevel(0);
    setTransition(null);
  };

  // Reload question cleanly if switching nodeId
  useEffect(() => {
    const latestTier = useLearningStore.getState().nodes[nodeId].currentTier;
    const q = sharedQuestionEngine.nextQuestion(
      nodeId,
      latestTier,
      pickPracticeFormat(latestTier, 0)
    );
    setSessionIndex(0);
    setQuestion(q);
    setSelectedOption(null);
    setInputValue('');
    setGradeResult(null);
    setAttemptRecorded(false);
    setUsedFullReveal(false);
    setAutoHintLevel(0);
    setTransition(null);
  }, [nodeId]);

  const handleFormatSwitch = (nextPref: 'auto' | QuestionFormat) => {
    setFormatPref(nextPref);
    loadNextQuestion(nextPref);
  };

  const insertToken = (token: string) => {
    if (gradeResult?.status === 'correct') return;
    setInputValue((prev) => prev + token);
    if (gradeResult?.status === 'wrong_form' || gradeResult?.status === 'invalid_syntax') {
      setGradeResult(null);
    }
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const res =
      question.format === 'mc'
        ? gradeMcSelection(question, selectedOption ?? '')
        : gradeShortInput(question, inputValue);

    setGradeResult(res);

    // Syntax error: prompt clean syntax fix without recording a miss
    if (res.status === 'invalid_syntax') {
      return;
    }

    // Layer 2 Wrong Form: algebraically equivalent! Give targeted Amber form feedback & let student polish without penalizing streak yet
    if (res.status === 'wrong_form') {
      setAutoHintLevel(1);
      return;
    }

    // Correct answer!
    if (res.status === 'correct') {
      if (!attemptRecorded) {
        const tr = recordPracticeAttempt({
          nodeId,
          tier: question.tier,
          correct: true,
          usedFullReveal,
          mistakeCode: null,
          questionPromptEn: question.prompt.en,
          questionPromptZh: question.prompt.zh,
          studentAnswer:
            question.format === 'mc'
              ? question.options?.find((o) => o.id === selectedOption)?.latex ?? ''
              : inputValue.trim(),
          canonicalLatex: question.canonicalLatex,
        });
        setAttemptRecorded(true);
        setTransition(tr);
      }
      return;
    }

    // Incorrect answer: NEVER dump full answer on first miss — open Level 1 Socratic nudge & log detected mistake code
    setAutoHintLevel(1);
    if (!attemptRecorded) {
      const studentAnsText =
        question.format === 'mc'
          ? question.options?.find((o) => o.id === selectedOption)?.latex ?? ''
          : inputValue.trim();

      const tr = recordPracticeAttempt({
        nodeId,
        tier: question.tier,
        correct: false,
        usedFullReveal,
        mistakeCode: res.detectedMistakeCode,
        questionPromptEn: question.prompt.en,
        questionPromptZh: question.prompt.zh,
        studentAnswer: studentAnsText,
        canonicalLatex: question.canonicalLatex,
      });
      setAttemptRecorded(true);
      setTransition(tr);
    }
  };

  const livePreview = question.format === 'short_input' ? rawInputToLatexPreview(inputValue) : '';
  const detectedDef = gradeResult?.detectedMistakeCode
    ? MISTAKE_MAP[gradeResult.detectedMistakeCode]
    : null;
  const isCompletedCorrect = gradeResult?.status === 'correct';

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6 sm:px-6 sm:pb-14 sm:pt-8">
      {/* Top Navigation & Format Controls */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <button
          id="practice-back-btn"
          type="button"
          onClick={remediationCode ? navigateToMistakeClinic : navigateToSkillTree}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#16202A] cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{remediationCode ? dict.exitRemediation : dict.backToTree}</span>
        </button>

        {/* Format Preference Toggle (Auto / MC / Input) */}
        <div className="inline-flex items-center rounded-xl border border-[#E4E1D9] bg-white p-0.5 text-[11px] font-semibold">
          {(['auto', 'mc', 'short_input'] as const).map((mode) => (
            <button
              key={mode}
              id={`format-mode-${mode}`}
              type="button"
              onClick={() => handleFormatSwitch(mode)}
              className={`rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${
                formatPref === mode
                  ? 'bg-[#16202A] text-white'
                  : 'text-[#64748B] hover:text-[#16202A]'
              }`}
            >
              {mode === 'auto'
                ? language === 'en'
                  ? 'Adaptive Mix'
                  : '自動混合'
                : mode === 'mc'
                  ? dict.questionFormatMC
                  : dict.questionFormatInput}
            </button>
          ))}
        </div>
      </div>

      {/* Remediation Clinic Banner (if launched from Mistake Clinic) */}
      {remediationCode && MISTAKE_MAP[remediationCode] && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#FECDD3] bg-[#FFF1F2] px-4 py-3 text-xs text-[#9F1239]">
          <div className="flex items-center gap-2">
            <Stethoscope className="h-4 w-4 shrink-0" />
            <span>
              <strong>{dict.remediationBanner}:</strong>{' '}
              <span className="font-mono-math font-bold">{remediationCode}</span> ·{' '}
              {language === 'en'
                ? MISTAKE_MAP[remediationCode].enLabel
                : MISTAKE_MAP[remediationCode].zhLabel}
            </span>
          </div>
        </div>
      )}

      {/* Node Status & Tier Mastery Header Card */}
      <div className="paper-card mb-5 rounded-2xl p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <span
                id="practice-current-tier"
                className="rounded-lg bg-[#16202A] px-2.5 py-0.5 font-mono-math text-xs font-bold text-white"
              >
                {dict.tierLabel} {progress.currentTier} / 5
              </span>
              {progress.mastered && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-0.5 text-xs font-bold text-[#0F766E]">
                  <Award className="h-3.5 w-3.5" />
                  <span>{dict.statusMastered}</span>
                </span>
              )}
            </div>
            <h1 className="mt-1.5 text-lg font-extrabold tracking-tight text-[#16202A] sm:text-xl">
              {node.title[language]}
            </h1>
            <p className="text-xs text-[#64748B]">{tierDescriptor.title[language]}</p>
          </div>

          {/* Promotion Streak OR Tier 5 Mastery Gate Indicator */}
          {progress.currentTier < 5 ? (
            <div className="rounded-xl bg-[#F7F6F2] px-3.5 py-2.5 text-right">
              <div className="text-[11px] font-semibold text-[#64748B]">
                {dict.streakToPromote}
              </div>
              <div className="mt-1 flex items-center justify-end gap-1.5">
                {Array.from({ length: PROMOTION_STREAK_REQUIRED }).map((_, i) => (
                  <span
                    key={i}
                    className={`h-2.5 w-7 rounded-full ${
                      i < progress.consecutiveCorrect ? 'bg-[#0F766E]' : 'bg-[#CBD5E1]'
                    }`}
                  />
                ))}
                <span className="ml-1 font-mono-math text-xs font-bold text-[#16202A]">
                  {progress.consecutiveCorrect}/{PROMOTION_STREAK_REQUIRED}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-[#ECFDF5]/70 border border-[#A7F3D0] px-3.5 py-2.5 text-right">
              <div className="text-[11px] font-bold text-[#0F766E]">
                {dict.tier5GateLabel}
              </div>
              <div className="mt-0.5 font-mono-math text-xs font-extrabold text-[#16202A]">
                {masteryStatus.tier5Correct}/{masteryStatus.tier5Attempts} ·{' '}
                {masteryStatus.accuracyPercent}%
              </div>
              <div className="text-[10px] text-[#065F46]">{dict.masteryRuleShort}</div>
            </div>
          )}
        </div>
      </div>

      {/* Main Question & Answer Card */}
      <form
        onSubmit={handleSubmit}
        className="paper-card animate-fade-slide rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-[#F0EFE9] px-2.5 py-1 text-[11px] font-bold text-[#475569]">
            {question.topicTag[language]}
          </span>
          <span className="font-mono-math text-[11px] font-semibold text-[#64748B]">
            {question.format === 'mc' ? dict.questionFormatMC : dict.questionFormatInput} · T
            {question.tier}
          </span>
        </div>

        {/* Question Prompt */}
        <div
          id="practice-question-prompt"
          className="mt-4 text-base font-medium leading-relaxed text-[#16202A] sm:text-lg"
        >
          <MathText text={question.prompt[language]} />
        </div>

        {/* MC Format */}
        {question.format === 'mc' && question.options && (
          <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
            {question.options.map((opt) => {
              const isSelected = selectedOption === opt.id;
              let cardClass = 'border-[#E4E1D9] bg-white hover:border-[#94A3B8]';
              if (isCompletedCorrect && opt.isCorrect) {
                cardClass = 'border-[#0F766E] bg-[#ECFDF5] ring-1 ring-[#0F766E]';
              } else if (gradeResult?.status === 'incorrect' && isSelected) {
                cardClass = 'border-[#BE123C] bg-[#FFF1F2]';
              } else if (isSelected) {
                cardClass = 'border-[#16202A] bg-[#F7F6F2] ring-1 ring-[#16202A]';
              }

              return (
                <button
                  key={opt.id}
                  id={`practice-mc-opt-${opt.id}`}
                  type="button"
                  disabled={isCompletedCorrect}
                  onClick={() => {
                    setSelectedOption(opt.id);
                    if (gradeResult?.status === 'incorrect') setGradeResult(null);
                  }}
                  className={`flex items-center gap-3 rounded-xl border p-4 text-left transition-all ${cardClass} ${
                    isCompletedCorrect ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#F0EFE9] font-mono-math text-xs font-bold text-[#16202A]">
                    {opt.id}
                  </span>
                  <MathExpression latex={opt.latex} className="text-sm sm:text-base" />
                </button>
              );
            })}
          </div>
        )}

        {/* Short Math Input Format with Live KaTeX Preview & Math Keypad */}
        {question.format === 'short_input' && (
          <div className="mt-5 space-y-3">
            <div>
              <label
                htmlFor="practice-math-input"
                className="block text-xs font-bold text-[#475569]"
              >
                {dict.inputLabel}
              </label>
              <input
                ref={inputRef}
                id="practice-math-input"
                type="text"
                value={inputValue}
                disabled={isCompletedCorrect}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (gradeResult && gradeResult.status !== 'correct') {
                    setGradeResult(null);
                  }
                }}
                placeholder={question.inputPlaceholder?.[language] ?? ''}
                autoComplete="off"
                spellCheck={false}
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 font-mono-math text-sm text-[#16202A] shadow-xs focus:border-[#0F766E] focus:outline-none disabled:bg-[#F7F6F2]"
              />
              {question.inputHint && (
                <p className="mt-1 text-[11px] text-[#64748B]">
                  {question.inputHint[language]}
                </p>
              )}
            </div>

            {/* Quick Math Keypad */}
            {!isCompletedCorrect && (
              <div className="flex flex-wrap gap-1.5" aria-label="Math symbol keypad">
                {MATH_KEYPAD_TOKENS.map((tok) => (
                  <button
                    key={tok}
                    type="button"
                    onClick={() => insertToken(tok)}
                    className="rounded-lg border border-[#E4E1D9] bg-[#F7F6F2] px-2.5 py-1 font-mono-math text-xs font-semibold text-[#16202A] hover:border-[#0F766E] hover:bg-white transition-colors cursor-pointer"
                  >
                    {tok === 'sqrt(' ? '√(' : tok}
                  </button>
                ))}
              </div>
            )}

            {/* Live KaTeX Preview */}
            {livePreview && (
              <div
                id="practice-live-preview"
                className="flex items-center justify-between rounded-xl border border-[#E4E1D9] bg-[#F7F6F2] px-4 py-2.5"
              >
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                  {dict.livePreviewLabel}
                </span>
                <MathExpression latex={livePreview} className="text-base text-[#16202A]" />
              </div>
            )}
          </div>
        )}

        {/* Two-Layer Grading Feedback Banners */}
        {gradeResult && (
          <div className="animate-fade-slide mt-5 space-y-2.5">
            {gradeResult.status === 'correct' && (
              <div
                id="correct-banner"
                className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-4 text-xs text-[#065F46]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E]" />
                    <div>
                      <div className="text-sm font-extrabold">{dict.correctBannerTitle}</div>
                      <p className="mt-0.5 leading-relaxed">
                        <MathText text={gradeResult.feedback[language]} />
                      </p>
                    </div>
                  </div>
                  {transition && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-white px-2.5 py-1 font-mono-math text-xs font-bold text-[#0F766E] shadow-xs">
                      <Sparkles className="h-3 w-3" />+{transition.xpEarned} XP
                    </span>
                  )}
                </div>
              </div>
            )}

            {gradeResult.status === 'wrong_form' && (
              <div
                id="wrong-form-banner"
                className="rounded-xl border border-[#FDE68A] bg-[#FFFBEB] p-4 text-xs text-[#92400E]"
              >
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-[#D97706]" />
                  <div>
                    <div className="text-sm font-extrabold">{dict.formCheckBannerTitle}</div>
                    <p className="mt-1 leading-relaxed">
                      <MathText
                        text={
                          gradeResult.formDetail?.[language] ??
                          gradeResult.feedback[language]
                        }
                      />
                    </p>
                    {detectedDef && (
                      <div className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 font-mono-math text-[11px] font-bold text-[#B45309] border border-[#FDE68A]">
                        <span>{detectedDef.code}</span>
                        <span className="font-sans">
                          · {language === 'en' ? detectedDef.enLabel : detectedDef.zhLabel}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {gradeResult.status === 'incorrect' && (
              <div
                id="incorrect-banner"
                className="rounded-xl border border-[#FECDD3] bg-[#FFF1F2] p-4 text-xs text-[#9F1239]"
              >
                <div className="flex items-start gap-2.5">
                  <XCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#BE123C]" />
                  <div>
                    <div className="text-sm font-extrabold">{dict.incorrectBannerTitle}</div>
                    <p className="mt-0.5 leading-relaxed">
                      <MathText text={gradeResult.feedback[language]} />
                    </p>
                    {detectedDef && (
                      <div className="mt-2 inline-flex flex-wrap items-center gap-1.5 rounded-full bg-white px-2.5 py-0.5 font-mono-math text-[11px] font-bold text-[#BE123C] border border-[#FECDD3]">
                        <span>{dict.detectedMistakeLabel}:</span>
                        <span>{detectedDef.code}</span>
                        <span className="font-sans">
                          · {language === 'en' ? detectedDef.enLabel : detectedDef.zhLabel}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {gradeResult.status === 'invalid_syntax' && (
              <div className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] p-3.5 text-xs text-[#334155]">
                <div className="font-bold">{dict.invalidSyntaxTitle}</div>
                <p className="mt-0.5">{gradeResult.feedback[language]}</p>
              </div>
            )}

            {/* Adaptive Promotion / Demotion / Mastery Event Banners */}
            {transition?.newlyMastered && (
              <div className="flex items-center gap-2.5 rounded-xl bg-[#0F766E] px-4 py-3 text-xs font-bold text-white shadow-sm">
                <Award className="h-5 w-5 shrink-0" />
                <span>{dict.masteredBanner}</span>
              </div>
            )}
            {transition?.promotedTo && (
              <div className="flex items-center gap-2.5 rounded-xl bg-[#16202A] px-4 py-3 text-xs font-bold text-white">
                <ArrowUpRight className="h-4 w-4 text-[#34D399]" />
                <span>
                  {dict.promotedBanner} {transition.promotedTo}
                  {language === 'zh' ? ' 層！' : '!'}
                </span>
              </div>
            )}
            {transition?.demotedTo && (
              <div className="flex items-center gap-2.5 rounded-xl border border-[#FDE68A] bg-[#FFFBEB] px-4 py-3 text-xs font-semibold text-[#92400E]">
                <ArrowDownRight className="h-4 w-4 shrink-0" />
                <span>
                  {dict.demotedBanner} {transition.demotedTo}
                  {language === 'zh' ? ' 層。' : '.'}
                </span>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons Row */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          {!isCompletedCorrect ? (
            <button
              id="practice-submit-btn"
              type="submit"
              disabled={
                question.format === 'mc' ? !selectedOption : inputValue.trim().length === 0
              }
              className="inline-flex items-center gap-2 rounded-xl bg-[#16202A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0F766E] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <span>
                {gradeResult?.status === 'wrong_form'
                  ? dict.tryAgainForm
                  : dict.submitAnswer}
              </span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <div />
          )}

          {(isCompletedCorrect || attemptRecorded) && (
            <button
              id="practice-next-btn"
              type="button"
              onClick={() => loadNextQuestion()}
              className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
            >
              <span>{dict.nextQuestion}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Progressive 3-Level Socratic Tutor Panel */}
        <SocraticHintPanel
          question={question}
          detectedMistakeCode={gradeResult?.detectedMistakeCode ?? null}
          studentAnswer={
            question.format === 'mc'
              ? question.options?.find((o) => o.id === selectedOption)?.latex ?? ''
              : inputValue
          }
          autoOpenLevel={autoHintLevel}
          onFullRevealOpened={() => setUsedFullReveal(true)}
        />
      </form>
    </div>
  );
};
