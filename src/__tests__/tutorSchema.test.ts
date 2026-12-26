import { describe, expect, it } from 'vitest';
import {
  buildStrictTutorSystemPrompt,
  parseAndValidateTutorJson,
} from '../tutor/katexJsonSchema';
import { getOfflineSocraticHint } from '../tutor/offlineFallback';
import { requestSocraticHint } from '../tutor/aiClient';
import { generateRawQuestion } from '../engine/questionEngine';

describe('Socratic Tutor & Strict Double-Escaped KaTeX JSON Schema', () => {
  it('accepts valid double-escaped KaTeX JSON payloads cleanly', () => {
    const validRawJson = `{
      "level": 2,
      "mistakeCode": "IND-02",
      "title": { "en": "Check Negative Exponents", "zh": "檢查負指數化簡" },
      "prompt": { "en": "Convert $y^{-4}$ using $a^{-n} = \\\\frac{1}{a^n}$ and simplify $\\\\sqrt{x^2}$.", "zh": "利用 $a^{-n} = \\\\frac{1}{a^n}$ 化簡 $y^{-4}$。" },
      "checkStep": { "en": "Check whether $x^5 \\\\times y^{-4} = \\\\frac{x^5}{y^4}$.", "zh": "核對 $x^5 \\\\times y^{-4} = \\\\frac{x^5}{y^4}$。" },
      "encouragement": { "en": "Adjust the denominator and try again!", "zh": "把負指數移至分母後再試一次！" }
    }`;

    const res = parseAndValidateTutorJson(validRawJson, 2);
    expect(res.ok).toBe(true);
    expect(res.payload?.source).toBe('ai');
    expect(res.payload?.mistakeCode).toBe('IND-02');
    expect(res.payload?.prompt.en).toContain('\\frac{1}{a^n}');
  });

  it('rejects single-escaped LaTeX backslashes (e.g. \\frac, \\times) that corrupt JSON strings', () => {
    // Raw string where LLM wrote single-escaped "\frac" instead of "\\frac"
    const brokenSingleEscape = `{
      "level": 1,
      "mistakeCode": "IND-02",
      "title": { "en": "Hint", "zh": "提示" },
      "prompt": { "en": "Use $\\frac{1}{x^2}$ here.", "zh": "用 $\\frac{1}{x^2}$。" },
      "encouragement": { "en": "Keep going!", "zh": "加油！" }
    }`;

    const res = parseAndValidateTutorJson(brokenSingleEscape, 1);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/single-escaped LaTeX/i);
  });

  it('rejects malformed KaTeX expressions inside JSON strings', () => {
    const brokenKatex = `{
      "level": 1,
      "mistakeCode": null,
      "title": { "en": "Hint", "zh": "提示" },
      "prompt": { "en": "Compute $\\\\frac{1}{2$", "zh": "計算 $\\\\frac{1}{2}$" },
      "encouragement": { "en": "Try again.", "zh": "再試一次。" }
    }`;

    const res = parseAndValidateTutorJson(brokenKatex, 1);
    expect(res.ok).toBe(false);
    expect(res.error).toMatch(/Invalid KaTeX/i);
  });

  it('delivers 3 progressive offline Socratic levels without leaking full answer on Level 1', async () => {
    const q = generateRawQuestion('indices_subject', 3, 'short_input');

    const level1 = await requestSocraticHint(
      { question: q, level: 1, detectedMistakeCode: 'IND-02', studentAnswer: 'x^2' },
      { enabled: false, provider: 'gemini', apiKey: '', endpoint: '', model: '' }
    );
    expect(level1.source).toBe('offline');
    expect(level1.level).toBe(1);
    expect(level1.workedSteps).toBeUndefined();

    const level2 = getOfflineSocraticHint({
      question: q,
      level: 2,
      detectedMistakeCode: 'IND-02',
      studentAnswer: 'x^2',
    });
    expect(level2.level).toBe(2);
    expect(level2.mistakeCode).toBe('IND-02');
    expect(level2.checkStep).toBeDefined();

    const level3 = getOfflineSocraticHint({
      question: q,
      level: 3,
      detectedMistakeCode: 'IND-02',
      studentAnswer: 'x^2',
    });
    expect(level3.level).toBe(3);
    expect(level3.workedSteps && level3.workedSteps.length).toBeGreaterThan(0);

    expect(buildStrictTutorSystemPrompt()).toContain('DOUBLE-ESCAPED');
  });
});
