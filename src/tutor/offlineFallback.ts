import type { MistakeCode, QuestionSpec, SocraticTutorPayload } from '../types';
import { MISTAKE_MAP } from '../data/mistakeTaxonomy';

export interface TutorRequestContext {
  question: QuestionSpec;
  level: 1 | 2 | 3;
  detectedMistakeCode: MistakeCode | null;
  studentAnswer: string;
}

/**
 * Built-in deterministic 3-level Socratic Tutor powered by the 30-code HKDSE
 * mistake taxonomy. Works 100% offline with zero API key required.
 */
export function getOfflineSocraticHint(
  ctx: TutorRequestContext,
  schemaNote?: string
): SocraticTutorPayload {
  const { question, level, detectedMistakeCode } = ctx;
  const activeCode = detectedMistakeCode ?? question.defaultMistakeCode;
  const mistakeDef = MISTAKE_MAP[activeCode];

  if (level === 1) {
    return {
      level: 1,
      source: 'offline',
      mistakeCode: detectedMistakeCode,
      title: {
        en: 'Level 1 · Conceptual Nudge',
        zh: '第 1 層・概念輕提示',
      },
      prompt: question.conceptualNudge,
      encouragement: {
        en: 'Try applying this first idea on your own before opening the next checkpoint!',
        zh: '先按這個思路自己試算一步，看看能不能立即找出突破口！',
      },
      schemaNote,
    };
  }

  if (level === 2) {
    return {
      level: 2,
      source: 'offline',
      mistakeCode: activeCode,
      title: {
        en: `Level 2 · Targeted Check (${activeCode}: ${mistakeDef.enLabel})`,
        zh: `第 2 層・針對性核查（${activeCode}：${mistakeDef.zhLabel}）`,
      },
      prompt: mistakeDef.socraticPrompt,
      checkStep: question.checkpointPrompt,
      encouragement: {
        en: 'Verify this specific step and resubmit—you can still keep your promotion streak alive!',
        zh: '檢查完這一步後再重新提交，你依然可以保住晉級連勝！',
      },
      schemaNote,
    };
  }

  // Level 3: Full step-by-step worked breakdown + remediation takeaway
  return {
    level: 3,
    source: 'offline',
    mistakeCode: activeCode,
    title: {
      en: 'Level 3 · Complete Worked Solution',
      zh: '第 3 層・完整分步詳解',
    },
    prompt: {
      en: `Follow each Foundation step below carefully. Final answer: $${question.canonicalLatex}$.`,
      zh: `細閱以下完整解題步驟。最終標準答案：$${question.canonicalLatex}$。`,
    },
    workedSteps: question.workedSteps,
    encouragement: mistakeDef.remediationTip,
    schemaNote,
  };
}
