import type { McOption, MistakeCode } from '../types';

export type Rng = () => number;

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x === 0 ? 1 : x;
}

export function simplifyFraction(num: number, den: number): [number, number] {
  if (den === 0) throw new Error('Division by zero in fraction');
  const sign = den < 0 ? -1 : 1;
  const n = num * sign;
  const d = Math.abs(den);
  const g = gcd(n, d);
  return [n / g, d / g];
}

export function formatFractionLatex(num: number, den: number): string {
  const [n, d] = simplifyFraction(num, den);
  if (d === 1) return `${n}`;
  if (n < 0) return `-\\frac{${Math.abs(n)}}{${d}}`;
  return `\\frac{${n}}{${d}}`;
}

export function formatFractionPlain(num: number, den: number): string {
  const [n, d] = simplifyFraction(num, den);
  if (d === 1) return `${n}`;
  return `${n}/${d}`;
}

export function randInt(min: number, max: number, rng: Rng = Math.random): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

export function pick<T>(items: readonly T[], rng: Rng = Math.random): T {
  return items[Math.floor(rng() * items.length)];
}

export function pickExcluding<T>(items: readonly T[], excluded: T[], rng: Rng = Math.random): T {
  const filtered = items.filter((item) => !excluded.includes(item));
  return pick(filtered.length > 0 ? filtered : items, rng);
}

export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/**
 * Formats a clean polynomial string in LaTeX (or plain math syntax) from descending coefficients.
 * Example: [1, -3, 2] with var 'x' -> "x^2 - 3x + 2"
 */
export function formatPoly(coeffs: number[], variable = 'x'): string {
  const degree = coeffs.length - 1;
  const parts: string[] = [];

  for (let i = 0; i < coeffs.length; i++) {
    const c = coeffs[i];
    const power = degree - i;
    if (c === 0) continue;

    const absC = Math.abs(c);
    const isFirst = parts.length === 0;
    const sign = c < 0 ? (isFirst ? '-' : ' - ') : isFirst ? '' : ' + ';

    let term = '';
    if (power === 0) {
      term = `${absC}`;
    } else if (power === 1) {
      term = absC === 1 ? variable : `${absC}${variable}`;
    } else {
      term = absC === 1 ? `${variable}^${power}` : `${absC}${variable}^${power}`;
    }

    parts.push(`${sign}${term}`);
  }

  return parts.length > 0 ? parts.join('') : '0';
}

/**
 * Formats a linear factor (ax + b) cleanly for both LaTeX and plain syntax.
 */
export function formatLinearFactor(a: number, b: number, variable = 'x'): string {
  const lead = a === 1 ? variable : a === -1 ? `-${variable}` : `${a}${variable}`;
  if (b === 0) return lead;
  const sign = b > 0 ? ' + ' : ' - ';
  return `(${lead}${sign}${Math.abs(b)})`;
}

function synthesizeFallbackDistractor(
  correctLatex: string,
  attemptOffset: number
): string {
  const trimmed = correctLatex.trim();

  // Percentage e.g. "50\%"
  const pctMatch = trimmed.match(/^(-?\d+)\\%$/);
  if (pctMatch) {
    const base = Number(pctMatch[1]);
    const deltas = [5, -5, 10, -10, 15, 20, -15, 25];
    const next = Math.max(1, base + deltas[attemptOffset % deltas.length]);
    return `${next}\\%`;
  }

  // Currency e.g. "\$4,122" or "-\$40"
  const currMatch = trimmed.match(/^(-?)\\\$([\d,]+)$/);
  if (currMatch) {
    const sign = currMatch[1];
    const base = Number(currMatch[2].replace(/,/g, ''));
    const step = base >= 1000 ? 150 : base >= 200 ? 40 : 15;
    const deltas = [step, -step, step * 2, -step * 2, step * 3];
    const next = Math.max(10, base + deltas[attemptOffset % deltas.length]);
    return `${sign}\\$${next.toLocaleString('en-US')}`;
  }

  // Plain integer e.g. "-12" or "42"
  const intMatch = trimmed.match(/^-?\d+$/);
  if (intMatch) {
    const base = Number(trimmed);
    const deltas = [2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 1, -1];
    return `${base + deltas[attemptOffset % deltas.length]}`;
  }

  // Coordinate pair e.g. "(3, -5)"
  const coordMatch = trimmed.match(/^\((-?\d+),\s*(-?\d+)\)$/);
  if (coordMatch) {
    const x = Number(coordMatch[1]);
    const y = Number(coordMatch[2]);
    const variants = [
      `(${x + 1}, ${y})`,
      `(${x}, ${y + 1})`,
      `(${y}, ${x})`,
      `(${x - 1}, ${y + 2})`,
      `(${-x}, ${y + 1})`,
    ];
    return variants[attemptOffset % variants.length];
  }

  // Single-variable power e.g. "x^{6}"
  const powMatch = trimmed.match(/^([a-zA-Z])\^\{(\d+)\}$/);
  if (powMatch) {
    const v = powMatch[1];
    const exp = Number(powMatch[2]);
    const deltas = [1, 2, -1, 3, 4];
    const nextExp = Math.max(1, exp + deltas[attemptOffset % deltas.length]);
    return `${v}^{${nextExp}}`;
  }

  // Expression with integer coefficients or exponents: perturb the last standalone integer
  const lastNumMatch = trimmed.match(/^(.*?)(\d+)([^0-9]*)$/);
  if (lastNumMatch) {
    const [, prefix, digits, suffix] = lastNumMatch;
    const val = Number(digits);
    const deltas = [1, 2, 3, 4, 5, 6];
    return `${prefix}${val + deltas[attemptOffset % deltas.length]}${suffix}`;
  }

  return `${trimmed} + ${attemptOffset + 1}`;
}

/**
 * Builds deduplicated 4-option MC array, ensuring all distractors have unique LaTeX/label strings
 * and exactly one option is correct.
 */
export function buildMcOptions(
  correctLatex: string,
  distractors: Array<{ latex: string; label?: { en: string; zh: string }; mistakeCode: MistakeCode }>,
  rng: Rng = Math.random,
  correctLabel?: { en: string; zh: string }
): McOption[] {
  const keyOf = (latex: string, label?: { en: string; zh: string }) =>
    (label ? label.en : latex).replace(/\s+/g, '');

  const seen = new Set<string>([keyOf(correctLatex, correctLabel)]);
  const selected: Array<{
    latex: string;
    label?: { en: string; zh: string };
    isCorrect: boolean;
    mistakeCode?: MistakeCode;
  }> = [{ latex: correctLatex, label: correctLabel, isCorrect: true }];

  for (const d of distractors) {
    const norm = keyOf(d.latex, d.label);
    if (!seen.has(norm)) {
      seen.add(norm);
      selected.push({
        latex: d.latex,
        label: d.label,
        isCorrect: false,
        mistakeCode: d.mistakeCode,
      });
    }
    if (selected.length === 4) break;
  }

  const fallbackCode: MistakeCode = distractors[0]?.mistakeCode ?? 'IND-01';
  let offset = 0;
  while (selected.length < 4 && offset < 20) {
    const candidate = synthesizeFallbackDistractor(correctLatex, offset++);
    const norm = candidate.replace(/\s+/g, '');
    if (!seen.has(norm)) {
      seen.add(norm);
      selected.push({ latex: candidate, isCorrect: false, mistakeCode: fallbackCode });
    }
  }

  const shuffled = shuffle(selected, rng);
  const labels = ['A', 'B', 'C', 'D'];
  return shuffled.map((item, idx) => ({
    id: labels[idx] ?? `O${idx}`,
    latex: item.latex,
    label: item.label,
    isCorrect: item.isCorrect,
    mistakeCode: item.mistakeCode,
  }));
}

/**
 * Converts a student's plain math input (e.g. "2x^2/(3y)", "sqrt(x)", "x = (d-b)/(a-c)")
 * into readable KaTeX preview markup.
 */
export function rawInputToLatexPreview(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';

  let s = trimmed
    .replace(/[−–—]/g, '-')
    .replace(/×/g, '\\cdot ')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/±/g, '\\pm ')
    .replace(/√\(([^)]+)\)/g, '\\sqrt{$1}')
    .replace(/√([a-zA-Z0-9]+)/g, '\\sqrt{$1}')
    .replace(/sqrt\(([^)]+)\)/gi, '\\sqrt{$1}')
    .replace(/\b(or|或)\b/gi, '\\text{ or }')
    .replace(/\*/g, '\\cdot ');

  // Convert simple exponent groupings x^(-2) or x^-2 -> x^{-2}
  s = s.replace(/\^\(([^)]+)\)/g, '^{$1}');
  s = s.replace(/\^(-?\d+)/g, '^{$1}');

  // Convert clean single-level fractions like (a+b)/(c-d) or 3x^2/y^3
  s = s.replace(/\(([^()]+)\)\s*\/\s*\(([^()]+)\)/g, '\\frac{$1}{$2}');
  s = s.replace(/\(([^()]+)\)\s*\/\s*([a-zA-Z0-9^{}\\]+)/g, '\\frac{$1}{$2}');
  s = s.replace(/([a-zA-Z0-9^{}\\]+)\s*\/\s*\(([^()]+)\)/g, '\\frac{$1}{$2}');
  s = s.replace(/(-?[a-zA-Z0-9^{}\\]+)\s*\/\s*([a-zA-Z0-9^{}\\]+)/g, '\\frac{$1}{$2}');

  return s;
}
