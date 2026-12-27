import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Flame,
  FunctionSquare,
  GitBranch,
  Percent,
  RotateCcw,
  Ruler,
  Scale,
  ShieldCheck,
  Sigma,
  Sparkles,
  Superscript,
  TrendingUp,
} from 'lucide-react';
import { SYLLABUS_NODES } from '../data/syllabus';
import { t } from '../data/i18n';
import { useLearningStore } from '../store/useLearningStore';
import type { SkillNodeId, Tier } from '../types';
import { MathText } from './MathText';

const NODE_ICONS: Record<SkillNodeId, React.ComponentType<{ className?: string }>> = {
  indices_subject: Superscript,
  factorization_percent: Percent,
  quadratic_equations: Sigma,
  functions_graphs: FunctionSquare,
  polynomials: GitBranch,
  variations: Scale,
  coordinate_geometry: TrendingUp,
  inequalities: Ruler,
};

const TIERS: Tier[] = [1, 2, 3, 4, 5];

export const SkillTree: React.FC = () => {
  const language = useLearningStore((s) => s.language);
  const xp = useLearningStore((s) => s.xp);
  const globalStreak = useLearningStore((s) => s.globalStreak);
  const nodes = useLearningStore((s) => s.nodes);
  const mistakeLogs = useLearningStore((s) => s.mistakeLogs);
  const openDiagnostic = useLearningStore((s) => s.openDiagnostic);
  const openPractice = useLearningStore((s) => s.openPractice);
  const navigateToMistakeClinic = useLearningStore((s) => s.navigateToMistakeClinic);

  const [showGuardrailDetails, setShowGuardrailDetails] = useState(false);

  const dict = t(language);
  const masteredCount = Object.values(nodes).filter((n) => n.mastered).length;
  const totalAttempts = Object.values(nodes).reduce((sum, n) => sum + n.totalAttempts, 0);
  const totalCorrect = Object.values(nodes).reduce((sum, n) => sum + n.totalCorrect, 0);
  const overallAccuracy = totalAttempts > 0 ? Math.round((totalCorrect / totalAttempts) * 100) : null;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-6 sm:px-6 sm:pb-14 sm:pt-8">
      {/* Hero Title + Compact Stats */}
      <section className="mb-7 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div className="max-w-2xl">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-semibold text-[#0F766E]">
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>{dict.foundationBadge}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#16202A] sm:text-3xl">
            {dict.skillTreeTitle}
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-[#475569] sm:text-[15px]">
            {dict.skillTreeSubtitle}
          </p>
        </div>

        {/* Mobile/Hero summary stats strip */}
        <div className="grid grid-cols-3 gap-2.5 sm:flex sm:items-center">
          <div className="paper-card rounded-xl px-3.5 py-2.5 text-center sm:min-w-[92px]">
            <div className="flex items-center justify-center gap-1 text-lg font-extrabold text-[#0F766E]">
              <Award className="h-4 w-4" />
              <span>
                {masteredCount}/{SYLLABUS_NODES.length}
              </span>
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">{dict.masteredCountLabel}</div>
          </div>
          <div className="paper-card rounded-xl px-3.5 py-2.5 text-center sm:min-w-[92px]">
            <div className="flex items-center justify-center gap-1 text-lg font-extrabold text-[#16202A]">
              <Sparkles className="h-4 w-4 text-[#0F766E]" />
              <span>{xp}</span>
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">{dict.xpLabel}</div>
          </div>
          <div className="paper-card rounded-xl px-3.5 py-2.5 text-center sm:min-w-[92px]">
            <div className="flex items-center justify-center gap-1 text-lg font-extrabold text-[#D97706]">
              <Flame className="h-4 w-4" />
              <span>{globalStreak}</span>
            </div>
            <div className="text-[11px] font-medium text-[#64748B]">
              {overallAccuracy !== null ? `${overallAccuracy}%` : dict.streakLabel}
            </div>
          </div>
        </div>
      </section>

      {/* Strict Syllabus Guardrail Disclosure Bar */}
      <section className="mb-6 rounded-2xl border border-[#E4E1D9] bg-white px-4 py-3">
        <button
          id="toggle-guardrail-details"
          type="button"
          onClick={() => setShowGuardrailDetails((v) => !v)}
          className="flex w-full items-center justify-between gap-3 text-left cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#0F766E]" />
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#0F766E]">
                {dict.syllabusGuardrailTitle}
              </span>
              <p className="text-xs text-[#475569] sm:text-sm">{dict.syllabusGuardrailBody}</p>
            </div>
          </div>
          {showGuardrailDetails ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-[#64748B]" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-[#64748B]" />
          )}
        </button>

        {showGuardrailDetails && (
          <div className="mt-3 grid gap-2 border-t border-[#F0EFE9] pt-3 sm:grid-cols-2">
            {SYLLABUS_NODES.map((node) => (
              <div key={node.id} className="rounded-xl bg-[#F7F6F2] p-2.5 text-xs">
                <div className="font-bold text-[#16202A]">
                  {node.order}. {node.title[language]}
                </div>
                <div className="mt-1 text-[#64748B]">
                  <span className="font-semibold text-[#BE123C]">
                    {language === 'en' ? 'Excluded (NF): ' : '已排除（非基礎）：'}
                  </span>
                  {node.excludedNonFoundation.map((item) => item[language]).join('; ')}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Interactive 6-Node Gamified Skill Tree */}
      <section aria-label="Skill Tree Nodes" className="relative">
        {/* Subtle vertical timeline connector on desktop */}
        <div
          className="pointer-events-none absolute left-1/2 top-8 bottom-8 hidden w-px -translate-x-1/2 bg-gradient-to-b from-[#CBD5E1] via-[#0F766E]/35 to-[#CBD5E1] md:block"
          aria-hidden="true"
        />

        <div className="grid gap-5 md:grid-cols-2">
          {SYLLABUS_NODES.map((node) => {
            const progress = nodes[node.id];
            const Icon = NODE_ICONS[node.id];
            const accuracy =
              progress.totalAttempts > 0
                ? Math.round((progress.totalCorrect / progress.totalAttempts) * 100)
                : null;
            const tier5Accuracy =
              progress.tier5Attempts > 0
                ? Math.round((progress.tier5Correct / progress.tier5Attempts) * 100)
                : 0;
            const currentTierDescriptor = node.tiers[progress.currentTier - 1];
            const nodeMistakeHits = mistakeLogs.filter((m) => m.nodeId === node.id).length;

            return (
              <article
                key={node.id}
                id={`skill-node-card-${node.id}`}
                className="paper-card paper-card-hover relative flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  {/* Card Top Row: Icon + Index + Status Badge */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-white shadow-xs"
                        style={{ backgroundColor: progress.mastered ? '#0F766E' : node.accentColor }}
                      >
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[#64748B]">
                          <span>
                            {language === 'en' ? `Node 0${node.order}` : `課題 0${node.order}`}
                          </span>
                          <span>·</span>
                          <span className="font-mono-math">{node.codePrefix}</span>
                        </div>
                        <h2 className="text-base font-bold leading-snug text-[#16202A]">
                          {node.title[language]}
                        </h2>
                      </div>
                    </div>

                    {/* Status Pill */}
                    {progress.mastered ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#ECFDF5] px-2.5 py-1 text-xs font-bold text-[#0F766E]">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{dict.statusMastered}</span>
                      </span>
                    ) : progress.diagnosticCompleted ? (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-[#EFF6FF] px-2.5 py-1 text-xs font-bold text-[#1D4ED8]">
                        {dict.tierLabel} {progress.currentTier}/5
                      </span>
                    ) : (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-[#F0EFE9] px-2.5 py-1 text-xs font-semibold text-[#475569]">
                        {dict.statusNotStarted}
                      </span>
                    )}
                  </div>

                  {/* Subtitle */}
                  <p className="mt-3 text-xs leading-relaxed text-[#475569]">
                    <MathText text={node.subtitle[language]} />
                  </p>

                  {/* 5-Tier Ladder Bar */}
                  <div className="mt-4">
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-[#16202A]">
                        {progress.diagnosticCompleted
                          ? `${dict.tierLabel} ${progress.currentTier}: ${currentTierDescriptor.title[language]}`
                          : language === 'en'
                            ? 'Tiers 1–5 Adaptive Ladder'
                            : '第 1–5 層自適應階梯'}
                      </span>
                      <span className="font-mono-math text-[#64748B]">
                        {progress.diagnosticCompleted ? `T${progress.currentTier}/T5` : '—'}
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5" aria-label="Tier progress">
                      {TIERS.map((tierNum) => {
                        const isReached =
                          progress.diagnosticCompleted && tierNum <= progress.currentTier;
                        const isCurrent =
                          progress.diagnosticCompleted && tierNum === progress.currentTier;
                        return (
                          <div
                            key={tierNum}
                            className={`h-2 rounded-full transition-all ${
                              progress.mastered
                                ? 'bg-[#0F766E]'
                                : isCurrent
                                  ? 'bg-[#D97706]'
                                  : isReached
                                    ? 'bg-[#0F766E]/75'
                                    : 'bg-[#E4E1D9]'
                            }`}
                            title={`${dict.tierLabel} ${tierNum}`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {/* Metrics Row: Accuracy & Tier 5 Mastery Gate */}
                  <div className="mt-4 grid grid-cols-2 gap-2.5 rounded-xl bg-[#F7F6F2] p-2.5 text-xs">
                    <div>
                      <div className="text-[11px] text-[#64748B]">{dict.accuracyLabel}</div>
                      <div className="mt-0.5 flex items-baseline gap-1.5">
                        <span className="font-bold text-[#16202A]">
                          {accuracy !== null ? `${accuracy}%` : '—'}
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          ({progress.totalCorrect}/{progress.totalAttempts})
                        </span>
                      </div>
                    </div>
                    <div>
                      <div className="text-[11px] text-[#64748B]">{dict.tier5GateLabel}</div>
                      <div className="mt-0.5 flex items-baseline gap-1.5">
                        <span
                          className={`font-bold ${
                            progress.mastered ? 'text-[#0F766E]' : 'text-[#16202A]'
                          }`}
                        >
                          {progress.tier5Correct}/{progress.tier5Attempts}
                        </span>
                        <span className="text-[11px] text-[#64748B]">
                          {progress.tier5Attempts > 0 ? `${tier5Accuracy}%` : 'min 5 @ 80%'}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Actions Footer */}
                <div className="mt-4 flex items-center justify-between gap-2 pt-1">
                  {!progress.diagnosticCompleted ? (
                    <button
                      id={`start-diagnostic-${node.id}`}
                      type="button"
                      onClick={() => openDiagnostic(node.id)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#16202A] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#0F766E] transition-colors cursor-pointer"
                    >
                      <span>{dict.startDiagnostic}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  ) : (
                    <>
                      <button
                        id={`continue-practice-${node.id}`}
                        type="button"
                        onClick={() => openPractice(node.id)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#0F766E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#115E59] transition-colors cursor-pointer"
                      >
                        <span>
                          {progress.mastered ? dict.masteryReview : dict.continuePractice}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        id={`retake-diagnostic-${node.id}`}
                        type="button"
                        onClick={() => openDiagnostic(node.id)}
                        title={dict.retakeDiagnostic}
                        className="flex items-center gap-1 rounded-xl border border-[#E4E1D9] bg-white px-3 py-2.5 text-xs font-semibold text-[#475569] hover:border-[#16202A] hover:text-[#16202A] transition-colors cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">{dict.retakeDiagnostic}</span>
                      </button>
                    </>
                  )}
                </div>

                {nodeMistakeHits > 0 && (
                  <button
                    type="button"
                    onClick={navigateToMistakeClinic}
                    className="mt-2.5 flex items-center justify-between rounded-lg bg-[#FFF1F2] px-2.5 py-1.5 text-[11px] font-semibold text-[#BE123C] hover:bg-[#FFE4E6] transition-colors cursor-pointer"
                  >
                    <span>
                      {language === 'en'
                        ? `${nodeMistakeHits} logged error pattern(s) in Clinic`
                        : `錯題診所已記錄 ${nodeMistakeHits} 次相關錯誤`}
                    </span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
};
