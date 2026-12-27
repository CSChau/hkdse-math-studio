import React, { useEffect, useState } from 'react';
import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Award,
  CheckCircle2,
  Flame,
  RotateCcw,
  Sparkles,
  Stethoscope,
  X,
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
  PROMOTION_STREAK_REQUIRED,
} from '../engine/adaptiveRouter';
import { sharedQuestionEngine } from '../engine/questionEngine';
import { gradeMcSelection } from '../engine/grader';
import type {
  GradeResult,
  QuestionSpec,
  SkillNodeId,
} from '../types';
import { MathExpression, MathText } from './MathText';
import { QuestionDiagram } from './QuestionDiagram';
import { Paper2ToolkitBar } from './Paper2ToolkitBar';
import { SocraticHintPanel } from './SocraticHintPanel';

interface PracticeArenaProps {
  nodeId: SkillNodeId;
}

export const PracticeArena: React.FC<PracticeArenaProps> = ({ nodeId }) => {
  const language = useLearningStore((s) => s.language);
  const progress = useLearningStore((s) => s.nodes[nodeId]);
  const globalStreak = useLearningStore((s) => s.globalStreak);
  const remediationCode = useLearningStore((s) => s.remediationMistakeCode);
  const navigateToSkillTree = useLearningStore((s) => s.navigateToSkillTree);
  const navigateToMistakeClinic = useLearningStore((s) => s.navigateToMistakeClinic);
  const recordPracticeAttempt = useLearningStore((s) => s.recordPracticeAttempt);

  const node = SYLLABUS_NODE_MAP[nodeId];
  const dict = t(language);
  const tierDescriptor = node.tiers[progress.currentTier - 1];
  const masteryStatus = getMasteryGateStatus(progress);

  const [question, setQuestion] = useState<QuestionSpec>(() =>
    sharedQuestionEngine.nextQuestion(nodeId, progress.currentTier, 'mc')
  );
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [eliminatedOptions, setEliminatedOptions] = useState<Record<string, boolean>>({});
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [attemptRecorded, setAttemptRecorded] = useState(false);
  const [usedFullReveal, setUsedFullReveal] = useState(false);
  const [autoHintLevel, setAutoHintLevel] = useState<0 | 1 | 2 | 3>(0);
  const [transition, setTransition] = useState<PracticeOutcomeTransition | null>(null);

  const loadNextQuestion = () => {
    const latestTier = useLearningStore.getState().nodes[nodeId].currentTier;
    const nextQ = sharedQuestionEngine.nextQuestion(nodeId, latestTier, 'mc');
    setQuestion(nextQ);
    setSelectedOption(null);
    setEliminatedOptions({});
    setGradeResult(null);
    setAttemptRecorded(false);
    setUsedFullReveal(false);
    setAutoHintLevel(0);
    setTransition(null);
  };

  // Reload question cleanly if switching nodeId
  useEffect(() => {
    const latestTier = useLearningStore.getState().nodes[nodeId].currentTier;
    const q = sharedQuestionEngine.nextQuestion(nodeId, latestTier, 'mc');
    setQuestion(q);
    setSelectedOption(null);
    setEliminatedOptions({});
    setGradeResult(null);
    setAttemptRecorded(false);
    setUsedFullReveal(false);
    setAutoHintLevel(0);
    setTransition(null);
  }, [nodeId]);

  const toggleEliminateOption = (optId: string) => {
    if (gradeResult?.status === 'correct') return;
    setEliminatedOptions((prev) => {
      const nextElim = !prev[optId];
      if (nextElim && selectedOption === optId) {
        setSelectedOption(null);
      }
      return { ...prev, [optId]: nextElim };
    });
  };

  const selectOptionCleanly = (optId: string) => {
    if (gradeResult?.status === 'correct') return;
    setSelectedOption(optId);
    if (eliminatedOptions[optId]) {
      setEliminatedOptions((prev) => ({ ...prev, [optId]: false }));
    }
    if (gradeResult?.status === 'incorrect') setGradeResult(null);
  };

  const submitSelection = () => {
    if (!selectedOption) return;
    const res = gradeMcSelection(question, selectedOption);
    setGradeResult(res);

    if (res.status === 'invalid_syntax') {
      return;
    }

    const pickedOpt = question.options?.find((o) => o.id === selectedOption);
    const studentAnsText = pickedOpt
      ? pickedOpt.label
        ? pickedOpt.label[language]
        : pickedOpt.latex
      : '';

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
          studentAnswer: studentAnsText,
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitSelection();
  };

  const detectedDef = gradeResult?.detectedMistakeCode
    ? MISTAKE_MAP[gradeResult.detectedMistakeCode]
    : null;
  const isCompletedCorrect = gradeResult?.status === 'correct';
  const eliminatedCount = Object.values(eliminatedOptions).filter(Boolean).length;

  // Keyboard shortcuts for snappy Paper 2 MC gameplay (A-D choose option, Enter submit/next)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.metaKey ||
        e.ctrlKey ||
        e.altKey ||
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        document.querySelector('[role="dialog"]') !== null
      ) {
        return;
      }
      const key = e.key.toUpperCase();
      if (!isCompletedCorrect && ['A', 'B', 'C', 'D'].includes(key)) {
        if (question.options?.some((o) => o.id === key)) {
          selectOptionCleanly(key);
        }
      } else if (e.key === 'Enter') {
        if (isCompletedCorrect) {
          e.preventDefault();
          loadNextQuestion();
        } else if (selectedOption) {
          e.preventDefault();
          submitSelection();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [question, isCompletedCorrect, selectedOption, eliminatedOptions, gradeResult, attemptRecorded, usedFullReveal]);

  const pickedOption = question.options?.find((o) => o.id === selectedOption);
  const studentAnsForTutor = pickedOption
    ? pickedOption.label
      ? pickedOption.label[language]
      : pickedOption.latex
    : '';

  return (
    <div className="mx-auto max-w-3xl px-4 pb-24 pt-6 sm:px-6 sm:pb-14 sm:pt-8">
      {/* Top Navigation & Paper 2 Game Badges */}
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

        <div className="flex items-center gap-2">
          {globalStreak >= 2 && (
            <span
              id="combo-streak-pill"
              className="inline-flex items-center gap-1 rounded-full border border-[#FDE68A] bg-[#FFFBEB] px-2.5 py-1 font-mono-math text-[11px] font-bold text-[#B45309]"
            >
              <Flame className="h-3.5 w-3.5 text-[#D97706]" />
              <span>
                {language === 'en'
                  ? `${globalStreak}× Combo`
                  : `${globalStreak} 連勝`}
              </span>
            </span>
          )}
          <span className="inline-flex items-center rounded-full border border-[#E4E1D9] bg-white px-2.5 py-1 text-[11px] font-bold text-[#16202A]">
            {dict.questionFormatMC}
          </span>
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

      {/* Main Question & Paper 2 MC Answer Card */}
      <form
        onSubmit={handleSubmit}
        className="paper-card animate-fade-slide rounded-2xl p-5 sm:p-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-md bg-[#F0EFE9] px-2.5 py-1 text-[11px] font-bold text-[#475569]">
            {question.topicTag[language]}
          </span>
          <span className="font-mono-math text-[11px] font-semibold text-[#64748B]">
            {dict.questionFormatMC} · T{question.tier}
          </span>
        </div>

        {/* Question Prompt */}
        <div
          id="practice-question-prompt"
          className="mt-4 text-base font-medium leading-relaxed text-[#16202A] sm:text-lg"
        >
          <MathText text={question.prompt[language]} />
        </div>

        {/* Optional Dynamic SVG Graph / Number Line Diagram */}
        {question.diagram && <QuestionDiagram diagram={question.diagram} />}

        {/* Optional HKDSE Paper 2 Roman-Numeral Statements (I, II, III) */}
        {question.statements && question.statements.length > 0 && (
          <div
            id="practice-roman-statements"
            className="mt-4 space-y-2 rounded-xl border border-[#E4E1D9] bg-[#FBFBF9] p-4"
          >
            {question.statements.map((st) => (
              <div key={st.roman} className="flex items-start gap-2.5 text-sm sm:text-base text-[#16202A]">
                <span className="w-6 shrink-0 font-serif font-bold text-[#0F766E]">
                  {st.roman}.
                </span>
                <span className="leading-relaxed">
                  <MathText text={st.text[language]} />
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Learner-Diversity Paper 2 Exam Tools (Dual-Language Terms, Formulas & Shortcuts, Elimination status) */}
        <Paper2ToolkitBar
          question={question}
          mode="practice"
          eliminatedCount={eliminatedCount}
          onResetEliminated={() => setEliminatedOptions({})}
        />

        {/* Paper 2 A–D MC Options with Strike-Out / Elimination Tool */}
        {question.options && (
          <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
            {question.options.map((opt) => {
              const isSelected = selectedOption === opt.id;
              const isEliminated = !isCompletedCorrect && Boolean(eliminatedOptions[opt.id]);

              let cardClass = 'border-[#E4E1D9] bg-white hover:border-[#94A3B8]';
              if (isCompletedCorrect && opt.isCorrect) {
                cardClass = 'border-[#0F766E] bg-[#ECFDF5] ring-1 ring-[#0F766E]';
              } else if (gradeResult?.status === 'incorrect' && isSelected) {
                cardClass = 'border-[#BE123C] bg-[#FFF1F2]';
              } else if (isSelected) {
                cardClass = 'border-[#16202A] bg-[#F7F6F2] ring-1 ring-[#16202A]';
              } else if (isEliminated) {
                cardClass = 'border-dashed border-[#CBD5E1] bg-[#F7F6F2]/80 opacity-55';
              }

              return (
                <div
                  key={opt.id}
                  onContextMenu={(e) => {
                    if (!isCompletedCorrect) {
                      e.preventDefault();
                      toggleEliminateOption(opt.id);
                    }
                  }}
                  className={`flex items-stretch overflow-hidden rounded-xl border transition-all ${cardClass}`}
                >
                  <button
                    id={`practice-mc-opt-${opt.id}`}
                    type="button"
                    disabled={isCompletedCorrect}
                    onClick={() => selectOptionCleanly(opt.id)}
                    className={`flex flex-1 items-center gap-3 p-4 text-left ${
                      isCompletedCorrect ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono-math text-xs font-bold ${
                        isCompletedCorrect && opt.isCorrect
                          ? 'bg-[#0F766E] text-white'
                          : isSelected
                            ? 'bg-[#16202A] text-white'
                            : isEliminated
                              ? 'bg-[#E2E8F0] text-[#94A3B8]'
                              : 'bg-[#F0EFE9] text-[#16202A]'
                      }`}
                    >
                      {opt.id}
                    </span>
                    <span
                      className={`text-sm sm:text-base ${
                        isEliminated
                          ? 'text-[#94A3B8] line-through decoration-[#94A3B8] decoration-2'
                          : 'text-[#16202A]'
                      }`}
                    >
                      {opt.label ? (
                        <MathText text={opt.label[language]} />
                      ) : (
                        <MathExpression latex={opt.latex} />
                      )}
                    </span>
                  </button>

                  {!isCompletedCorrect && (
                    <button
                      id={`practice-eliminate-${opt.id}`}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleEliminateOption(opt.id);
                      }}
                      title={
                        isEliminated
                          ? language === 'en'
                            ? `Restore option ${opt.id}`
                            : `還原選項 ${opt.id}`
                          : language === 'en'
                            ? `Cross out option ${opt.id}`
                            : `排除選項 ${opt.id}`
                      }
                      aria-label={
                        isEliminated
                          ? `Restore option ${opt.id}`
                          : `Cross out option ${opt.id}`
                      }
                      aria-pressed={isEliminated}
                      className={`flex w-10 shrink-0 items-center justify-center border-l transition-colors cursor-pointer ${
                        isEliminated
                          ? 'border-[#CBD5E1] bg-[#E2E8F0]/70 text-[#475569] hover:bg-[#CBD5E1] hover:text-[#16202A]'
                          : 'border-[#F0EFE9] text-[#94A3B8] hover:bg-[#FFF1F2] hover:text-[#BE123C]'
                      }`}
                    >
                      {isEliminated ? (
                        <RotateCcw className="h-3.5 w-3.5" />
                      ) : (
                        <X className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Grading Feedback Banners */}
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
              disabled={!selectedOption}
              className="inline-flex items-center gap-2 rounded-xl bg-[#16202A] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#0F766E] disabled:opacity-40 transition-colors cursor-pointer"
            >
              <span>{dict.submitAnswer}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <span className="hidden text-[11px] text-[#64748B] sm:inline">
              {language === 'en' ? 'Tip: Press Enter for next question' : '提示：按 Enter 進入下一題'}
            </span>
          )}

          {(isCompletedCorrect || attemptRecorded) && (
            <button
              id="practice-next-btn"
              type="button"
              onClick={loadNextQuestion}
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
          studentAnswer={studentAnsForTutor}
          autoOpenLevel={autoHintLevel}
          onFullRevealOpened={() => setUsedFullReveal(true)}
        />
      </form>
    </div>
  );
};
