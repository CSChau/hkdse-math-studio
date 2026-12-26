import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Compass,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { SYLLABUS_NODE_MAP } from '../data/syllabus';
import { t } from '../data/i18n';
import { useLearningStore } from '../store/useLearningStore';
import {
  DIAGNOSTIC_QUESTION_COUNT,
  getStartingTierForSelfRating,
  stepDiagnosticTier,
} from '../engine/diagnostic';
import { sharedQuestionEngine } from '../engine/questionEngine';
import { gradeMcSelection, gradeShortInput } from '../engine/grader';
import { rawInputToLatexPreview } from '../engine/mathUtils';
import type {
  ClampedDiagnosticTier,
  DiagnosticRecord,
  GradeResult,
  MistakeCode,
  QuestionSpec,
  SelfRating,
  SkillNodeId,
  Tier,
} from '../types';
import { MathExpression, MathText } from './MathText';

interface DiagnosticFlowProps {
  nodeId: SkillNodeId;
}

type Stage = 'self_rating' | 'questioning' | 'summary';

export const DiagnosticFlow: React.FC<DiagnosticFlowProps> = ({ nodeId }) => {
  const language = useLearningStore((s) => s.language);
  const navigateToSkillTree = useLearningStore((s) => s.navigateToSkillTree);
  const completeDiagnostic = useLearningStore((s) => s.completeDiagnostic);
  const openPractice = useLearningStore((s) => s.openPractice);

  const node = SYLLABUS_NODE_MAP[nodeId];
  const dict = t(language);

  const [stage, setStage] = useState<Stage>('self_rating');
  const [selfRating, setSelfRating] = useState<SelfRating>(2);
  const [currentTier, setCurrentTier] = useState<ClampedDiagnosticTier>(2);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [question, setQuestion] = useState<QuestionSpec | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [inputValue, setInputValue] = useState('');
  const [gradeResult, setGradeResult] = useState<GradeResult | null>(null);
  const [records, setRecords] = useState<DiagnosticRecord[]>([]);
  const [loggedMistakes, setLoggedMistakes] = useState<
    Array<{
      code: MistakeCode;
      tier: Tier;
      promptEn: string;
      promptZh: string;
      studentAnswer: string;
      canonicalLatex: string;
    }>
  >([]);
  const [finalPlacement, setFinalPlacement] = useState<ClampedDiagnosticTier>(1);

  const startDiagnostic = () => {
    const startTier = getStartingTierForSelfRating(selfRating);
    setCurrentTier(startTier);
    setQuestionIndex(0);
    setRecords([]);
    setLoggedMistakes([]);
    setSelectedOption(null);
    setInputValue('');
    setGradeResult(null);
    // Use MC for Q1 & Q3 and Short Math Input for Q2 so diagnostics sample both skills swiftly
    const firstQ = sharedQuestionEngine.nextQuestion(nodeId, startTier, 'mc');
    setQuestion(firstQ);
    setStage('questioning');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question || gradeResult) return;

    const res =
      question.format === 'mc'
        ? gradeMcSelection(question, selectedOption ?? '')
        : gradeShortInput(question, inputValue);

    if (res.status === 'invalid_syntax') {
      setGradeResult(res);
      return;
    }

    // In diagnostic, wrong_form still notifies student cleanly once before final scoring
    if (res.status === 'wrong_form') {
      setGradeResult(res);
      return;
    }

    const isCorrect = res.status === 'correct';
    const nextTier = stepDiagnosticTier(currentTier, isCorrect);

    setGradeResult(res);
    setRecords((prev) => [
      ...prev,
      {
        questionIndex,
        tier: currentTier,
        correct: isCorrect,
        mistakeCode: res.detectedMistakeCode,
        nextTier,
      },
    ]);

    if (!isCorrect && res.detectedMistakeCode) {
      const studentAnsText =
        question.format === 'mc'
          ? question.options?.find((o) => o.id === selectedOption)?.latex ?? ''
          : inputValue.trim();
      setLoggedMistakes((prev) => [
        ...prev,
        {
          code: res.detectedMistakeCode!,
          tier: currentTier,
          promptEn: question.prompt.en,
          promptZh: question.prompt.zh,
          studentAnswer: studentAnsText,
          canonicalLatex: question.canonicalLatex,
        },
      ]);
    }
  };

  const handleAdvance = () => {
    const latest = records[records.length - 1];
    if (!latest) return;

    const nextIdx = questionIndex + 1;
    if (nextIdx >= DIAGNOSTIC_QUESTION_COUNT) {
      const placed = latest.nextTier as ClampedDiagnosticTier;
      setFinalPlacement(placed);
      completeDiagnostic(nodeId, selfRating, placed, loggedMistakes);
      setStage('summary');
      return;
    }

    const nextTier = latest.nextTier as ClampedDiagnosticTier;
    const nextFormat = nextIdx === 1 ? 'short_input' : 'mc';
    const nextQ = sharedQuestionEngine.nextQuestion(nodeId, nextTier, nextFormat);
    setCurrentTier(nextTier);
    setQuestionIndex(nextIdx);
    setQuestion(nextQ);
    setSelectedOption(null);
    setInputValue('');
    setGradeResult(null);
  };

  const ratings: Array<{ value: SelfRating; title: string; desc: string; startTier: number }> = [
    { value: 1, title: dict.rating1Title, desc: dict.rating1Desc, startTier: 1 },
    { value: 2, title: dict.rating2Title, desc: dict.rating2Desc, startTier: 2 },
    { value: 3, title: dict.rating3Title, desc: dict.rating3Desc, startTier: 3 },
  ];

  const livePreview = question?.format === 'short_input' ? rawInputToLatexPreview(inputValue) : '';
  const isScored =
    gradeResult !== null &&
    (gradeResult.status === 'correct' || gradeResult.status === 'incorrect');

  return (
    <div className="mx-auto max-w-2xl px-4 pb-24 pt-6 sm:px-6 sm:pb-14 sm:pt-8">
      <button
        type="button"
        onClick={navigateToSkillTree}
        className="mb-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#16202A] cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>{dict.backToTree}</span>
      </button>

      {/* Node Header */}
      <div className="mb-5">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFF6FF] px-2.5 py-1 text-[11px] font-bold text-[#1D4ED8]">
          <Compass className="h-3.5 w-3.5" />
          <span>{dict.diagnosticTitle}</span>
        </div>
        <h1 className="mt-2 text-xl font-extrabold tracking-tight text-[#16202A] sm:text-2xl">
          {node.title[language]}
        </h1>
      </div>

      {/* Stage 1: Self-Rating Selection */}
      {stage === 'self_rating' && (
        <div className="paper-card animate-fade-slide rounded-2xl p-6">
          <h2 className="text-base font-bold text-[#16202A]">{dict.selfRatingTitle}</h2>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">{dict.selfRatingSubtitle}</p>

          <div className="mt-4 space-y-2.5">
            {ratings.map((item) => {
              const selected = selfRating === item.value;
              return (
                <button
                  key={item.value}
                  id={`self-rating-${item.value}`}
                  type="button"
                  onClick={() => setSelfRating(item.value)}
                  className={`flex w-full items-start justify-between gap-3 rounded-xl border p-4 text-left transition-all cursor-pointer ${
                    selected
                      ? 'border-[#0F766E] bg-[#ECFDF5]/70 ring-1 ring-[#0F766E]'
                      : 'border-[#E4E1D9] bg-white hover:border-[#94A3B8]'
                  }`}
                >
                  <div>
                    <div className="text-sm font-bold text-[#16202A]">{item.title}</div>
                    <p className="mt-0.5 text-xs text-[#475569]">{item.desc}</p>
                  </div>
                  <span
                    className={`shrink-0 rounded-lg px-2 py-1 font-mono-math text-[11px] font-bold ${
                      selected
                        ? 'bg-[#0F766E] text-white'
                        : 'bg-[#F0EFE9] text-[#475569]'
                    }`}
                  >
                    {dict.tierLabel} {item.startTier}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#F7F6F2] px-3.5 py-2.5 text-xs text-[#475569]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F766E]" />
            <span>{dict.diagnosticClampingNote}</span>
          </div>

          <button
            id="begin-diagnostic-btn"
            type="button"
            onClick={startDiagnostic}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#16202A] px-5 py-3 text-sm font-bold text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
          >
            <span>{dict.beginDiagnosticBtn}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Stage 2: 3-Question Clamped Diagnostic Sequence */}
      {stage === 'questioning' && question && (
        <form onSubmit={handleSubmit} className="paper-card animate-fade-slide rounded-2xl p-6">
          {/* Progress Header */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F0EFE9] pb-3.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#16202A]">
                {dict.diagnosticProgress} {questionIndex + 1} / {DIAGNOSTIC_QUESTION_COUNT}
              </span>
              <span className="rounded-full bg-[#EFF6FF] px-2.5 py-0.5 font-mono-math text-[11px] font-bold text-[#1D4ED8]">
                {dict.tierLabel} {currentTier}
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              {[0, 1, 2].map((i) => {
                const rec = records[i];
                return (
                  <span
                    key={i}
                    className={`h-2 w-7 rounded-full ${
                      rec
                        ? rec.correct
                          ? 'bg-[#0F766E]'
                          : 'bg-[#BE123C]'
                        : i === questionIndex
                          ? 'bg-[#D97706]'
                          : 'bg-[#E4E1D9]'
                    }`}
                  />
                );
              })}
            </div>
          </div>

          {/* Topic Tag & Prompt */}
          <div className="mt-4">
            <span className="inline-block rounded-md bg-[#F0EFE9] px-2 py-0.5 text-[11px] font-semibold text-[#475569]">
              {question.topicTag[language]}
            </span>
            <div className="mt-3 text-base font-medium leading-relaxed text-[#16202A]">
              <MathText text={question.prompt[language]} />
            </div>
          </div>

          {/* MC Options */}
          {question.format === 'mc' && question.options && (
            <div className="mt-5 grid gap-2.5 sm:grid-cols-2">
              {question.options.map((opt) => {
                const isSelected = selectedOption === opt.id;
                let borderStyle = 'border-[#E4E1D9] bg-white hover:border-[#94A3B8]';
                if (isScored) {
                  if (opt.isCorrect) borderStyle = 'border-[#0F766E] bg-[#ECFDF5]';
                  else if (isSelected) borderStyle = 'border-[#BE123C] bg-[#FFF1F2]';
                } else if (isSelected) {
                  borderStyle = 'border-[#16202A] bg-[#F7F6F2] ring-1 ring-[#16202A]';
                }

                return (
                  <button
                    key={opt.id}
                    id={`diag-mc-opt-${opt.id}`}
                    type="button"
                    disabled={isScored}
                    onClick={() => setSelectedOption(opt.id)}
                    className={`flex items-center gap-3 rounded-xl border p-3.5 text-left transition-all ${borderStyle} ${
                      isScored ? 'cursor-default' : 'cursor-pointer'
                    }`}
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-[#F0EFE9] font-mono-math text-xs font-bold text-[#16202A]">
                      {opt.id}
                    </span>
                    <MathExpression latex={opt.latex} className="text-sm text-[#16202A]" />
                  </button>
                );
              })}
            </div>
          )}

          {/* Short Math Input */}
          {question.format === 'short_input' && (
            <div className="mt-5">
              <label
                htmlFor="diag-math-input"
                className="block text-xs font-bold text-[#475569]"
              >
                {dict.inputLabel}
              </label>
              <input
                id="diag-math-input"
                type="text"
                value={inputValue}
                disabled={isScored}
                onChange={(e) => {
                  setInputValue(e.target.value);
                  if (gradeResult?.status === 'wrong_form' || gradeResult?.status === 'invalid_syntax') {
                    setGradeResult(null);
                  }
                }}
                placeholder={question.inputPlaceholder?.[language] ?? ''}
                autoComplete="off"
                className="mt-1.5 w-full rounded-xl border border-[#CBD5E1] bg-white px-4 py-3 font-mono-math text-sm text-[#16202A] focus:border-[#0F766E] focus:outline-none disabled:bg-[#F7F6F2]"
              />
              {livePreview && (
                <div className="mt-2 rounded-xl bg-[#F7F6F2] px-3.5 py-2 text-xs text-[#475569]">
                  <span className="mr-2 font-semibold">{dict.livePreviewLabel}:</span>
                  <MathExpression latex={livePreview} className="text-sm text-[#16202A]" />
                </div>
              )}
            </div>
          )}

          {/* Feedback Banner */}
          {gradeResult && (
            <div
              className={`animate-fade-slide mt-4 rounded-xl border p-3.5 text-xs ${
                gradeResult.status === 'correct'
                  ? 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46]'
                  : gradeResult.status === 'wrong_form'
                    ? 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E]'
                    : 'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239]'
              }`}
            >
              <div className="flex items-start gap-2">
                {gradeResult.status === 'correct' ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                ) : (
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                )}
                <div className="space-y-1">
                  <p className="font-bold">
                    <MathText text={gradeResult.feedback[language]} />
                  </p>
                  {gradeResult.formDetail && (
                    <p>
                      <MathText text={gradeResult.formDetail[language]} />
                    </p>
                  )}
                  {gradeResult.status === 'incorrect' && (
                    <p className="pt-0.5">
                      {language === 'en' ? 'Expected answer: ' : '正確答案：'}
                      <MathExpression latex={question.canonicalLatex} />
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Submit / Next Action */}
          <div className="mt-5 flex justify-end">
            {!isScored ? (
              <button
                id="diag-submit-btn"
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
              <button
                id="diag-next-btn"
                type="button"
                onClick={handleAdvance}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0F766E] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
              >
                <span>
                  {questionIndex + 1 < DIAGNOSTIC_QUESTION_COUNT
                    ? dict.nextQuestion
                    : dict.diagnosticCompleteTitle}
                </span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </form>
      )}

      {/* Stage 3: Clamped Placement Reveal */}
      {stage === 'summary' && (
        <div className="paper-card animate-fade-slide rounded-2xl p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ECFDF5] text-[#0F766E]">
              <Award className="h-6 w-6" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                {dict.diagnosticCompleteTitle}
              </div>
              <h2
                id="diagnostic-placed-tier"
                className="text-xl font-extrabold text-[#16202A]"
              >
                {language === 'en'
                  ? `${dict.diagnosticPlacedAt} ${finalPlacement}`
                  : `${dict.diagnosticPlacedAt} ${finalPlacement} 層`}
              </h2>
            </div>
          </div>

          {/* 3-Step Trajectory Breakdown */}
          <div className="mt-5 grid grid-cols-3 gap-2.5">
            {records.map((rec, idx) => (
              <div
                key={idx}
                className={`rounded-xl border p-3 text-center text-xs ${
                  rec.correct
                    ? 'border-[#A7F3D0] bg-[#ECFDF5]/60 text-[#065F46]'
                    : 'border-[#FECDD3] bg-[#FFF1F2]/60 text-[#9F1239]'
                }`}
              >
                <div className="font-mono-math text-[11px] font-bold">
                  Q{idx + 1} · T{rec.tier}
                </div>
                <div className="mt-1 font-bold">
                  {rec.correct
                    ? language === 'en'
                      ? 'Correct (+1)'
                      : '正確 (+1)'
                    : language === 'en'
                      ? 'Missed (−1)'
                      : '答錯 (−1)'}
                </div>
                <div className="mt-0.5 text-[10px] opacity-80">
                  → T{rec.nextTier}
                </div>
              </div>
            ))}
          </div>

          <p className="mt-4 rounded-xl bg-[#F7F6F2] p-3 text-xs leading-relaxed text-[#475569]">
            {dict.diagnosticNeverSkipNote}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              id="enter-practice-from-diag"
              type="button"
              onClick={() => openPractice(nodeId)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-5 py-3 text-sm font-bold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
            >
              <span>{dict.enterPracticeBtn}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={navigateToSkillTree}
              className="rounded-xl border border-[#E4E1D9] bg-white px-4 py-3 text-xs font-semibold text-[#475569] hover:border-[#16202A] cursor-pointer"
            >
              {dict.backToTree}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
