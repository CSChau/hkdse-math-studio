import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  BookOpenCheck,
  Brain,
  CheckCircle2,
  Cpu,
  Lightbulb,
  Loader2,
  SearchCheck,
  Sparkles,
} from 'lucide-react';
import type { MistakeCode, QuestionSpec, SocraticTutorPayload } from '../types';
import { MISTAKE_MAP } from '../data/mistakeTaxonomy';
import { t } from '../data/i18n';
import { useLearningStore } from '../store/useLearningStore';
import { requestSocraticHint } from '../tutor/aiClient';
import { MathExpression, MathText } from './MathText';

interface SocraticHintPanelProps {
  question: QuestionSpec;
  detectedMistakeCode: MistakeCode | null;
  studentAnswer: string;
  autoOpenLevel: 0 | 1 | 2 | 3;
  onHintUsed?: () => void;
  onFullRevealOpened: () => void;
}

export const SocraticHintPanel: React.FC<SocraticHintPanelProps> = ({
  question,
  detectedMistakeCode,
  studentAnswer,
  autoOpenLevel,
  onHintUsed,
  onFullRevealOpened,
}) => {
  const language = useLearningStore((s) => s.language);
  const aiConfig = useLearningStore((s) => s.aiConfig);
  const dict = t(language);

  const [maxUnlockedLevel, setMaxUnlockedLevel] = useState<0 | 1 | 2 | 3>(autoOpenLevel);
  const [activeLevel, setActiveLevel] = useState<0 | 1 | 2 | 3>(autoOpenLevel);
  const [payloadByLevel, setPayloadByLevel] = useState<
    Partial<Record<1 | 2 | 3, SocraticTutorPayload>>
  >({});
  const [loadingLevel, setLoadingLevel] = useState<1 | 2 | 3 | null>(null);

  // Reset hints cleanly whenever question changes
  useEffect(() => {
    setMaxUnlockedLevel(0);
    setActiveLevel(0);
    setPayloadByLevel({});
    setLoadingLevel(null);
  }, [question.id]);

  // Auto-open Level 1 (never dumping full answer!) when student hits a miss
  useEffect(() => {
    if (autoOpenLevel > 0 && maxUnlockedLevel < autoOpenLevel) {
      void openLevel(autoOpenLevel as 1 | 2 | 3, true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoOpenLevel, detectedMistakeCode]);

  const openLevel = async (level: 1 | 2 | 3, isAutoOpen = false) => {
    setActiveLevel(level);
    if (level > maxUnlockedLevel) {
      setMaxUnlockedLevel(level);
    }
    if (!isAutoOpen && level < 3) {
      onHintUsed?.();
    }
    if (level === 3) {
      onFullRevealOpened();
    }

    // Re-fetch Level 2 if mistake code changed since last cache
    const cached = payloadByLevel[level];
    if (cached && (level !== 2 || cached.mistakeCode === (detectedMistakeCode ?? question.defaultMistakeCode))) {
      return;
    }

    setLoadingLevel(level);
    const payload = await requestSocraticHint(
      {
        question,
        level,
        detectedMistakeCode,
        studentAnswer,
      },
      aiConfig
    );
    setPayloadByLevel((prev) => ({ ...prev, [level]: payload }));
    setLoadingLevel(null);
  };

  const activePayload = activeLevel > 0 ? payloadByLevel[activeLevel as 1 | 2 | 3] : undefined;
  const displayCode = detectedMistakeCode ?? activePayload?.mistakeCode ?? null;
  const mistakeInfo = displayCode ? MISTAKE_MAP[displayCode] : null;

  return (
    <section
      id="socratic-hint-panel"
      className="mt-5 rounded-2xl border border-[#E4E1D9] bg-[#FBFBF9] p-4 sm:p-5"
      aria-label={dict.socraticHeader}
    >
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#EFF6FF] text-[#1D4ED8]">
            <Brain className="h-4 w-4" />
          </div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#16202A]">
            {dict.socraticHeader}
          </h3>
        </div>

        <span className="inline-flex items-center gap-1 rounded-full bg-white px-2.5 py-1 text-[11px] font-semibold text-[#475569] border border-[#E4E1D9]">
          {activePayload?.source === 'ai' ? (
            <>
              <Sparkles className="h-3 w-3 text-[#1D4ED8]" />
              <span>{dict.tutorSourceAi}</span>
            </>
          ) : (
            <>
              <Cpu className="h-3 w-3 text-[#0F766E]" />
              <span>{dict.tutorSourceOffline}</span>
            </>
          )}
        </span>
      </div>

      {/* Progressive 3-Level Socratic Controls */}
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        <button
          id="hint-level-1-btn"
          type="button"
          onClick={() => void openLevel(1)}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all cursor-pointer ${
            activeLevel === 1
              ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#1D4ED8]'
              : 'border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#94A3B8]'
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5 shrink-0" />
          <span>{dict.hintLevel1Tag}</span>
        </button>

        <button
          id="hint-level-2-btn"
          type="button"
          onClick={() => void openLevel(2)}
          disabled={maxUnlockedLevel < 1 && !detectedMistakeCode}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
            maxUnlockedLevel < 1 && !detectedMistakeCode
              ? 'border-[#E2DFD6] bg-[#EFEDE6] text-[#64748B] cursor-not-allowed'
              : activeLevel === 2
                ? 'border-[#B45309] bg-[#FFFBEB] text-[#B45309] cursor-pointer'
                : 'border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#B45309] cursor-pointer'
          }`}
        >
          <SearchCheck className="h-3.5 w-3.5 shrink-0" />
          <span>{dict.hintLevel2Tag}</span>
        </button>

        <button
          id="hint-level-3-btn"
          type="button"
          onClick={() => void openLevel(3)}
          disabled={maxUnlockedLevel < 2}
          className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
            maxUnlockedLevel < 2
              ? 'border-[#E2DFD6] bg-[#EFEDE6] text-[#64748B] cursor-not-allowed'
              : activeLevel === 3
                ? 'border-[#0F766E] bg-[#ECFDF5] text-[#0F766E] cursor-pointer'
                : 'border-[#E2DFD6] bg-white text-[#3E4C5E] hover:border-[#0F766E] cursor-pointer'
          }`}
        >
          <BookOpenCheck className="h-3.5 w-3.5 shrink-0" />
          <span>{dict.hintLevel3Tag}</span>
        </button>
      </div>

      {/* Loading Indicator */}
      {loadingLevel !== null && (
        <div className="mt-4 flex items-center gap-2 rounded-xl bg-white p-3.5 text-xs font-medium text-[#475569] border border-[#E4E1D9]">
          <Loader2 className="h-4 w-4 animate-spin text-[#0F766E]" />
          <span>{dict.tutorLoading}</span>
        </div>
      )}

      {/* Active Socratic Hint Card */}
      {loadingLevel === null && activePayload && (
        <div
          id={`socratic-level-${activePayload.level}-content`}
          className="animate-fade-slide mt-4 rounded-xl border border-[#E4E1D9] bg-white p-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-extrabold text-[#16202A]">
              {activePayload.title[language]}
            </h4>
            {mistakeInfo && activePayload.level >= 2 && (
              <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1F2] px-2.5 py-0.5 font-mono-math text-[11px] font-bold text-[#BE123C]">
                <span>{mistakeInfo.code}</span>
                <span className="font-sans font-semibold">
                  · {language === 'en' ? mistakeInfo.enLabel : mistakeInfo.zhLabel}
                </span>
              </span>
            )}
          </div>

          <p className="mt-2.5 text-sm leading-relaxed text-[#16202A]">
            <MathText text={activePayload.prompt[language]} />
          </p>

          {/* Level 2 Specific Checkpoint + Pitfall Illustration */}
          {activePayload.level === 2 && activePayload.checkStep && (
            <div className="mt-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] p-3 text-xs leading-relaxed text-[#92400E]">
              <MathText text={activePayload.checkStep[language]} />
              {mistakeInfo && (
                <div className="mt-2 flex items-center gap-2 border-t border-[#FDE68A] pt-2 text-[#78350F]">
                  <span className="font-bold">
                    {language === 'en' ? 'Key Check:' : '重點公式：'}
                  </span>
                  <MathExpression latex={mistakeInfo.examplePitfallLatex} />
                </div>
              )}
            </div>
          )}

          {/* Level 3 Step-by-Step Worked Solution */}
          {activePayload.level === 3 && activePayload.workedSteps && (
            <div className="mt-3 space-y-2">
              <div className="flex items-center gap-1.5 rounded-lg bg-[#FFFBEB] px-2.5 py-1.5 text-[11px] font-medium text-[#B45309]">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                <span>{dict.fullRevealWarning}</span>
              </div>
              <ol className="space-y-2 pt-1">
                {activePayload.workedSteps.map((step, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 rounded-xl bg-[#F7F6F2] px-3 py-2.5 text-sm text-[#16202A]"
                  >
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#0F766E] text-[11px] font-bold text-white">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">
                      <MathText text={step[language]} />
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Encouragement / Remediation Takeaway */}
          <div className="mt-3 flex items-start gap-2 border-t border-[#F0EFE9] pt-2.5 text-xs text-[#475569]">
            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0F766E]" />
            <span>
              <MathText text={activePayload.encouragement[language]} />
            </span>
          </div>

          {activePayload.schemaNote && (
            <div className="mt-2 text-[11px] text-[#64748B]">
              {activePayload.schemaNote}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
