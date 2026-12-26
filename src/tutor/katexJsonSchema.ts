import katex from 'katex';
import type { BilingualText, MistakeCode, SocraticTutorPayload } from '../types';
import { MISTAKE_MAP } from '../data/mistakeTaxonomy';
import { parseMathSegments } from '../components/MathText';

export interface TutorJsonValidationResult {
  ok: boolean;
  payload?: SocraticTutorPayload;
  error?: string;
}

/**
 * System prompt contract enforcing strict double-escaped KaTeX inside JSON
 * and strict HKDSE Foundation syllabus boundaries.
 */
export function buildStrictTutorSystemPrompt(): string {
  return [
    'You are an HKDSE Mathematics (Compulsory Part — Foundation Topics ONLY) Socratic Tutor.',
    'STRICT SYLLABUS GUARDRAIL: Never reference Non-Foundation topics (complex numbers, sum/product of roots, completing the square, rational indices, logarithms, exponential equations, polynomial HCF/LCM).',
    'PEDAGOGY: On Level 1, give ONLY a conceptual nudge — NEVER reveal the final answer. On Level 2, guide the student to inspect the specific detected mistake pattern. On Level 3, give clear step-by-step worked steps.',
    'STRICT JSON & DOUBLE-ESCAPED KATEX CONTRACT:',
    '- Reply with ONE valid JSON object only (no extra prose outside JSON).',
    '- Wrap inline math in $...$ and DOUBLE-ESCAPE EVERY LaTeX backslash in JSON strings (e.g. "\\\\frac{a}{b}", "\\\\sqrt{x}", "\\\\times", "\\\\neq", "\\\\pm").',
    '- NEVER emit single-escaped "\\frac", "\\times", "\\beta", "\\right", or "\\neq" inside JSON strings because JSON turns them into control characters.',
    'Required JSON shape:',
    '{"level":1|2|3,"mistakeCode":"IND-01"|null,"title":{"en":"...","zh":"..."},"prompt":{"en":"...","zh":"..."},"checkStep":{"en":"...","zh":"..."},"workedSteps":[{"en":"...","zh":"..."}],"encouragement":{"en":"...","zh":"..."}}',
  ].join('\n');
}

/**
 * Checks raw JSON text BEFORE parsing for classic single-escaped LaTeX traps
 * where an LLM forgot double escaping (e.g. "\frac" instead of "\\frac", "\times" instead of "\\times").
 */
export function hasSingleEscapedLatexInRawJson(rawJson: string): string | null {
  // Match an odd number of backslashes immediately before LaTeX commands whose first letter is a JSON escape (f, b, t, r, n)
  const dangerousSingleEscape = /(^|[^\\])(\\\\)*\\(frac|dfrac|tfrac|beta|binom|bar|times|text|theta|tau|to|right|rho|neq|ne|nabla|nu)\b/;
  const match = rawJson.match(dangerousSingleEscape);
  if (match) {
    return `Detected single-escaped LaTeX command "\\${match[3]}" in raw JSON (must be double-escaped as "\\\\${match[3]}").`;
  }
  return null;
}

/**
 * Checks parsed strings for accidental control characters (\f, \b, \t, \r)
 * created by unescaped LaTeX commands.
 */
export function hasControlCharCorruption(text: string): boolean {
  // Form feed (\x0c from \frac), backspace (\x08 from \beta), tab (\x09 from \times), carriage return (\x0d from \right)
  return /[\x08\x09\x0c\x0d]/.test(text);
}

/**
 * Validates that every inline ($...$) and display ($$...$$) KaTeX expression inside a string
 * compiles cleanly with throwOnError: true and has zero raw LaTeX leaks outside delimiters.
 */
export function validateBilingualKaTeX(field: BilingualText, fieldName: string): string | null {
  for (const lang of ['en', 'zh'] as const) {
    const val = field[lang];
    if (typeof val !== 'string' || val.trim().length === 0) {
      return `Field "${fieldName}.${lang}" must be a non-empty string.`;
    }
    if (hasControlCharCorruption(val)) {
      return `Field "${fieldName}.${lang}" contains corrupted JSON control characters from unescaped LaTeX.`;
    }
    const segments = parseMathSegments(val);
    for (const seg of segments) {
      if (seg.type === 'inline' || seg.type === 'display') {
        try {
          katex.renderToString(seg.content, {
            displayMode: seg.type === 'display',
            throwOnError: true,
            strict: 'ignore',
          });
        } catch (err) {
          return `Invalid KaTeX in "${fieldName}.${lang}": ${(err as Error).message}`;
        }
      }
    }
  }
  return null;
}

function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenceMatch ? fenceMatch[1].trim() : trimmed;
}

/**
 * Parses and strictly validates an external LLM JSON tutor response.
 * Rejects invalid JSON, single-escaped LaTeX, broken KaTeX syntax, or missing bilingual fields.
 */
export function parseAndValidateTutorJson(
  rawText: string,
  expectedLevel: 1 | 2 | 3
): TutorJsonValidationResult {
  const cleaned = stripMarkdownFences(rawText);
  if (!cleaned) {
    return { ok: false, error: 'Empty tutor JSON response.' };
  }

  const rawEscapeErr = hasSingleEscapedLatexInRawJson(cleaned);
  if (rawEscapeErr) {
    return { ok: false, error: rawEscapeErr };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    return { ok: false, error: `JSON parse failed: ${(err as Error).message}` };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, error: 'Tutor JSON root must be an object.' };
  }

  const obj = parsed as Record<string, unknown>;
  const level = obj.level;
  if (level !== 1 && level !== 2 && level !== 3) {
    return { ok: false, error: 'Field "level" must be 1, 2, or 3.' };
  }
  if (level !== expectedLevel) {
    return { ok: false, error: `Expected hint level ${expectedLevel}, received ${level}.` };
  }

  const rawCode = obj.mistakeCode;
  let mistakeCode: MistakeCode | null = null;
  if (rawCode !== null && rawCode !== undefined) {
    if (typeof rawCode !== 'string' || !(rawCode in MISTAKE_MAP)) {
      return { ok: false, error: `Invalid mistakeCode "${String(rawCode)}".` };
    }
    mistakeCode = rawCode as MistakeCode;
  }

  const title = obj.title as BilingualText | undefined;
  const prompt = obj.prompt as BilingualText | undefined;
  const encouragement = obj.encouragement as BilingualText | undefined;

  if (!title || !prompt || !encouragement) {
    return { ok: false, error: 'Missing required bilingual fields: title, prompt, or encouragement.' };
  }

  const titleErr = validateBilingualKaTeX(title, 'title');
  if (titleErr) return { ok: false, error: titleErr };

  const promptErr = validateBilingualKaTeX(prompt, 'prompt');
  if (promptErr) return { ok: false, error: promptErr };

  const encErr = validateBilingualKaTeX(encouragement, 'encouragement');
  if (encErr) return { ok: false, error: encErr };

  let checkStep: BilingualText | undefined;
  if (obj.checkStep !== undefined && obj.checkStep !== null) {
    const cs = obj.checkStep as BilingualText;
    const csErr = validateBilingualKaTeX(cs, 'checkStep');
    if (csErr) return { ok: false, error: csErr };
    checkStep = cs;
  }

  let workedSteps: BilingualText[] | undefined;
  if (level === 3) {
    if (!Array.isArray(obj.workedSteps) || obj.workedSteps.length === 0) {
      return { ok: false, error: 'Level 3 tutor response must provide non-empty workedSteps array.' };
    }
    workedSteps = [];
    for (let i = 0; i < obj.workedSteps.length; i++) {
      const step = obj.workedSteps[i] as BilingualText;
      const stepErr = validateBilingualKaTeX(step, `workedSteps[${i}]`);
      if (stepErr) return { ok: false, error: stepErr };
      workedSteps.push(step);
    }
  }

  return {
    ok: true,
    payload: {
      level,
      source: 'ai',
      mistakeCode,
      title,
      prompt,
      checkStep,
      workedSteps,
      encouragement,
    },
  };
}
