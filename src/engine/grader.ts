import type { GradeResult, MistakeCode, QuestionSpec } from '../types';
import { gcd } from './mathUtils';

// ── Safe Recursive-Descent Math AST Parser (Zero eval) ────────────────────────

type TokenType = 'NUM' | 'IDENT' | 'OP' | 'LPAREN' | 'RPAREN';

interface Token {
  type: TokenType;
  value: string;
}

export type MathAst =
  | { kind: 'num'; value: number }
  | { kind: 'var'; name: string }
  | { kind: 'neg'; arg: MathAst }
  | { kind: 'sqrt'; arg: MathAst }
  | { kind: 'bin'; op: '+' | '-' | '*' | '/' | '^'; left: MathAst; right: MathAst };

/**
 * Normalizes student math syntax before tokenization:
 * - unicode operators, superscripts, whitespace
 * - basic LaTeX commands (\frac, \sqrt, \cdot, \times)
 */
export function normalizeMathSyntax(raw: string): string {
  let s = raw.trim();
  // Replace unicode minus/dash, multiplication, division, superscripts
  s = s
    .replace(/[−–—]/g, '-')
    .replace(/[×·•]/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/⁴/g, '^4')
    .replace(/⁵/g, '^5')
    .replace(/√\s*\(/g, 'sqrt(')
    .replace(/√\s*([a-zA-Z0-9]+)/g, 'sqrt($1)')
    .replace(/\\cdot/g, '*')
    .replace(/\\times/g, '*')
    .replace(/\\left/g, '')
    .replace(/\\right/g, '');

  // Convert nested \frac{a}{b} iteratively
  for (let pass = 0; pass < 4; pass++) {
    const next = s.replace(/\\frac\{([^{}]+)\}\{([^{}]+)\}/g, '(($1)/($2))');
    if (next === s) break;
    s = next;
  }

  // Convert \sqrt{a}
  s = s.replace(/\\sqrt\{([^{}]+)\}/g, 'sqrt($1)');

  // Replace braces with parentheses for grouping like x^{2}
  s = s.replace(/\{/g, '(').replace(/\}/g, ')');

  // Remove whitespace
  s = s.replace(/\s+/g, '');

  return s;
}

function tokenize(input: string): Token[] {
  const s = normalizeMathSyntax(input);
  const rawTokens: Token[] = [];
  let i = 0;

  while (i < s.length) {
    const ch = s[i];

    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      let dotCount = 0;
      while (i < s.length && /[0-9.]/.test(s[i])) {
        if (s[i] === '.') dotCount++;
        if (dotCount > 1) throw new Error('Invalid number format');
        numStr += s[i++];
      }
      if (numStr === '.') throw new Error('Invalid decimal point');
      rawTokens.push({ type: 'NUM', value: numStr });
      continue;
    }

    if (/[a-zA-Z]/.test(ch)) {
      // Check for 'sqrt' keyword
      if (s.slice(i, i + 4).toLowerCase() === 'sqrt') {
        rawTokens.push({ type: 'IDENT', value: 'sqrt' });
        i += 4;
        continue;
      }
      // Single-letter algebraic variables (so "xy" -> x * y, "2ab" -> 2 * a * b)
      rawTokens.push({ type: 'IDENT', value: ch });
      i += 1;
      continue;
    }

    if (ch === '(') {
      rawTokens.push({ type: 'LPAREN', value: '(' });
      i += 1;
      continue;
    }

    if (ch === ')') {
      rawTokens.push({ type: 'RPAREN', value: ')' });
      i += 1;
      continue;
    }

    if ('+-*/^'.includes(ch)) {
      rawTokens.push({ type: 'OP', value: ch });
      i += 1;
      continue;
    }

    throw new Error(`Unexpected character "${ch}"`);
  }

  // Insert implicit multiplication tokens: 2x, 2(, )x, )(, x(, xy
  const tokens: Token[] = [];
  for (let k = 0; k < rawTokens.length; k++) {
    const curr = rawTokens[k];
    const prev = tokens[tokens.length - 1];

    if (prev) {
      const prevIsValue =
        prev.type === 'NUM' ||
        prev.type === 'RPAREN' ||
        (prev.type === 'IDENT' && prev.value !== 'sqrt');
      const currStartsValue =
        curr.type === 'IDENT' || curr.type === 'LPAREN' || curr.type === 'NUM';

      if (prevIsValue && currStartsValue) {
        tokens.push({ type: 'OP', value: '*' });
      }
    }
    tokens.push(curr);
  }

  return tokens;
}

export function parseMathExpression(input: string): MathAst {
  const tokens = tokenize(input);
  if (tokens.length === 0) {
    throw new Error('Empty expression');
  }
  let pos = 0;

  const peek = (): Token | undefined => tokens[pos];
  const consume = (): Token => tokens[pos++];

  function parseAddSub(): MathAst {
    let node = parseMulDiv();
    while (peek()?.type === 'OP' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = consume().value as '+' | '-';
      const right = parseMulDiv();
      node = { kind: 'bin', op, left: node, right };
    }
    return node;
  }

  function parseMulDiv(): MathAst {
    let node = parseUnary();
    while (peek()?.type === 'OP' && (peek()!.value === '*' || peek()!.value === '/')) {
      const op = consume().value as '*' | '/';
      const right = parseUnary();
      node = { kind: 'bin', op, left: node, right };
    }
    return node;
  }

  function parseUnary(): MathAst {
    if (peek()?.type === 'OP' && peek()!.value === '+') {
      consume();
      return parseUnary();
    }
    if (peek()?.type === 'OP' && peek()!.value === '-') {
      consume();
      // Standard precedence: -x^2 = -(x^2)
      return { kind: 'neg', arg: parseUnary() };
    }
    return parsePower();
  }

  function parsePower(): MathAst {
    let base = parsePrimary();
    if (peek()?.type === 'OP' && peek()!.value === '^') {
      consume();
      // Right-associative and allows unary minus in exponent like x^-2
      const exponent = parseUnary();
      base = { kind: 'bin', op: '^', left: base, right: exponent };
    }
    return base;
  }

  function parsePrimary(): MathAst {
    const tok = peek();
    if (!tok) throw new Error('Unexpected end of expression');

    if (tok.type === 'NUM') {
      consume();
      return { kind: 'num', value: Number(tok.value) };
    }

    if (tok.type === 'IDENT') {
      consume();
      if (tok.value === 'sqrt') {
        if (peek()?.type === 'LPAREN') {
          consume();
          const arg = parseAddSub();
          if (peek()?.type !== 'RPAREN') throw new Error('Missing closing parenthesis for sqrt');
          consume();
          return { kind: 'sqrt', arg };
        }
        const arg = parsePrimary();
        return { kind: 'sqrt', arg };
      }
      return { kind: 'var', name: tok.value };
    }

    if (tok.type === 'LPAREN') {
      consume();
      const expr = parseAddSub();
      if (peek()?.type !== 'RPAREN') throw new Error('Missing closing parenthesis');
      consume();
      return expr;
    }

    throw new Error(`Unexpected token "${tok.value}"`);
  }

  const ast = parseAddSub();
  if (pos !== tokens.length) {
    throw new Error(`Unexpected trailing token "${tokens[pos].value}"`);
  }
  return ast;
}

export function evalAst(node: MathAst, env: Record<string, number>): number {
  switch (node.kind) {
    case 'num':
      return node.value;
    case 'var': {
      const val = env[node.name];
      if (val === undefined) throw new Error(`Unknown variable ${node.name}`);
      return val;
    }
    case 'neg':
      return -evalAst(node.arg, env);
    case 'sqrt': {
      const v = evalAst(node.arg, env);
      if (v < 0) return Number.NaN;
      return Math.sqrt(v);
    }
    case 'bin': {
      const l = evalAst(node.left, env);
      const r = evalAst(node.right, env);
      switch (node.op) {
        case '+':
          return l + r;
        case '-':
          return l - r;
        case '*':
          return l * r;
        case '/':
          return r === 0 ? Number.NaN : l / r;
        case '^':
          return Math.pow(l, r);
      }
    }
  }
}

export function collectAstVariables(node: MathAst, out = new Set<string>()): Set<string> {
  switch (node.kind) {
    case 'var':
      out.add(node.name);
      break;
    case 'neg':
    case 'sqrt':
      collectAstVariables(node.arg, out);
      break;
    case 'bin':
      collectAstVariables(node.left, out);
      collectAstVariables(node.right, out);
      break;
    case 'num':
      break;
  }
  return out;
}

const PROBE_SEEDS = [
  1.37, 2.71, 3.19, 4.63, 5.41, 2.13, 6.29, 3.83,
  -1.43, -2.57, 1.91, -3.17, 4.11, -1.79, 2.89, 5.17,
];

function buildProbeEnvs(
  variables: string[],
  positiveVars: Set<string>,
  count = 8
): Array<Record<string, number>> {
  const envs: Array<Record<string, number>> = [];
  for (let p = 0; p < count; p++) {
    const env: Record<string, number> = {};
    variables.forEach((v, idx) => {
      const rawVal = PROBE_SEEDS[(p * 3 + idx * 5) % PROBE_SEEDS.length];
      const adjusted = rawVal + (p * 0.17 + idx * 0.11);
      env[v] = positiveVars.has(v) ? Math.abs(adjusted) + 1.2 : adjusted;
    });
    envs.push(env);
  }
  return envs;
}

function approxEqual(a: number, b: number, tol = 1e-5): boolean {
  if (!Number.isFinite(a) || !Number.isFinite(b)) return false;
  return Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
}

export function areExpressionsEquivalent(
  studentAst: MathAst,
  canonicalAst: MathAst,
  hintVars: string[] = [],
  positiveVars: string[] = []
): boolean {
  const sVars = collectAstVariables(studentAst);
  const cVars = collectAstVariables(canonicalAst);

  // If student introduced completely foreign variables not in canonical, cannot be identically equal
  // unless they cancel out identically — we include all union variables in probes to verify identity!
  const allVars = Array.from(new Set([...hintVars, ...sVars, ...cVars]));
  const posSet = new Set(positiveVars);

  // If no variables, compare constant values directly
  if (allVars.length === 0) {
    return approxEqual(evalAst(studentAst, {}), evalAst(canonicalAst, {}));
  }

  const envs = buildProbeEnvs(allVars, posSet, 10);
  let validChecks = 0;

  for (const env of envs) {
    const sv = evalAst(studentAst, env);
    const cv = evalAst(canonicalAst, env);
    if (!Number.isFinite(sv) || !Number.isFinite(cv)) continue;
    if (!approxEqual(sv, cv)) return false;
    validChecks++;
  }

  return validChecks >= 5;
}

// ── Layer 2: Structural & Form Validators ─────────────────────────────────────

function hasNegativeExponent(node: MathAst): boolean {
  if (node.kind === 'bin' && node.op === '^') {
    const expVars = collectAstVariables(node.right);
    if (expVars.size === 0) {
      const val = evalAst(node.right, {});
      if (Number.isFinite(val) && val < 0) return true;
    }
    if (node.right.kind === 'neg') return true;
  }
  if (node.kind === 'neg' || node.kind === 'sqrt') return hasNegativeExponent(node.arg);
  if (node.kind === 'bin') {
    return hasNegativeExponent(node.left) || hasNegativeExponent(node.right);
  }
  return false;
}

function hasZeroExponent(node: MathAst): boolean {
  if (node.kind === 'bin' && node.op === '^') {
    const expVars = collectAstVariables(node.right);
    if (expVars.size === 0 && evalAst(node.right, {}) === 0) return true;
  }
  if (node.kind === 'neg' || node.kind === 'sqrt') return hasZeroExponent(node.arg);
  if (node.kind === 'bin') return hasZeroExponent(node.left) || hasZeroExponent(node.right);
  return false;
}

function hasNestedPower(node: MathAst): boolean {
  if (node.kind === 'bin' && node.op === '^') {
    if (node.left.kind === 'bin' && (node.left.op === '^' || node.left.op === '*' || node.left.op === '/')) {
      return true;
    }
  }
  if (node.kind === 'neg' || node.kind === 'sqrt') return hasNestedPower(node.arg);
  if (node.kind === 'bin') return hasNestedPower(node.left) || hasNestedPower(node.right);
  return false;
}

function countVariableOccurrences(node: MathAst, counts = new Map<string, number>()): Map<string, number> {
  if (node.kind === 'var') {
    counts.set(node.name, (counts.get(node.name) ?? 0) + 1);
  } else if (node.kind === 'neg' || node.kind === 'sqrt') {
    countVariableOccurrences(node.arg, counts);
  } else if (node.kind === 'bin') {
    countVariableOccurrences(node.left, counts);
    countVariableOccurrences(node.right, counts);
  }
  return counts;
}

function checkPositiveIndicesForm(studentAst: MathAst): {
  valid: boolean;
  mistakeCode?: MistakeCode;
  detail?: { en: string; zh: string };
} {
  if (hasNegativeExponent(studentAst)) {
    return {
      valid: false,
      mistakeCode: 'IND-02',
      detail: {
        en: 'Your expression is algebraically equivalent, but it still contains a negative index. Rewrite all negative powers in the denominator using positive indices only.',
        zh: '你的答案與正確答案代數等價，但仍含有負指數。請將負指數移到分母，並全部以正指數表示。',
      },
    };
  }
  if (hasZeroExponent(studentAst)) {
    return {
      valid: false,
      mistakeCode: 'IND-01',
      detail: {
        en: 'Your expression is algebraically equivalent, but remember to simplify any zero index ($a^0 = 1$).',
        zh: '你的答案代數等價，但請記得將零指數化簡（$a^0 = 1$）。',
      },
    };
  }
  if (hasNestedPower(studentAst)) {
    return {
      valid: false,
      mistakeCode: 'IND-01',
      detail: {
        en: 'Your expression is algebraically equivalent, but simplify the bracketed powers completely first.',
        zh: '你的答案代數等價，但請把括號外的次方完全展開化簡。',
      },
    };
  }
  const varCounts = countVariableOccurrences(studentAst);
  for (const [varName, count] of varCounts.entries()) {
    if (count > 1) {
      return {
        valid: false,
        mistakeCode: 'IND-01',
        detail: {
          en: `Your expression is algebraically equivalent, but the variable $${varName}$ still appears multiple times—combine like bases completely.`,
          zh: `你的答案代數等價，但變數 $${varName}$ 仍出現超過一次——請把同底數指數完全合併化簡。`,
        },
      };
    }
  }
  return { valid: true };
}

/**
 * Splits a multiplicative AST into its constituent factors with multiplicity.
 */
function extractMultiplicativeFactors(node: MathAst): MathAst[] {
  if (node.kind === 'neg') {
    return extractMultiplicativeFactors(node.arg);
  }
  if (node.kind === 'bin' && node.op === '*') {
    return [
      ...extractMultiplicativeFactors(node.left),
      ...extractMultiplicativeFactors(node.right),
    ];
  }
  if (node.kind === 'bin' && node.op === '^') {
    const expVars = collectAstVariables(node.right);
    if (expVars.size === 0) {
      const expVal = evalAst(node.right, {});
      if (Number.isInteger(expVal) && expVal >= 2 && expVal <= 6) {
        const inner = extractMultiplicativeFactors(node.left);
        const repeated: MathAst[] = [];
        for (let i = 0; i < expVal; i++) repeated.push(...inner);
        return repeated;
      }
    }
  }
  return [node];
}

function extractAdditiveTerms(node: MathAst): MathAst[] {
  if (node.kind === 'bin' && (node.op === '+' || node.op === '-')) {
    return [...extractAdditiveTerms(node.left), ...extractAdditiveTerms(node.right)];
  }
  return [node];
}

function getTermNumericCoeff(node: MathAst): number | null {
  if (node.kind === 'num') return Math.abs(node.value);
  if (node.kind === 'neg') return getTermNumericCoeff(node.arg);
  if (node.kind === 'var') return 1;
  if (node.kind === 'bin' && node.op === '^') return 1;
  if (node.kind === 'bin' && node.op === '*') {
    const l = getTermNumericCoeff(node.left);
    const r = getTermNumericCoeff(node.right);
    if (l !== null && r !== null) return l * r;
  }
  return null;
}

function factorHasCommonNumericGcd(factor: MathAst): boolean {
  const terms = extractAdditiveTerms(factor);
  if (terms.length < 2) return false;
  const coeffs: number[] = [];
  for (const term of terms) {
    const c = getTermNumericCoeff(term);
    if (c === null || !Number.isInteger(c) || c === 0) return false;
    coeffs.push(c);
  }
  const common = coeffs.reduce((acc, c) => gcd(acc, c));
  return common > 1;
}

function factorHasCommonVariable(factor: MathAst): boolean {
  const terms = extractAdditiveTerms(factor);
  if (terms.length < 2) return false;
  const termVarSets = terms.map((t) => collectAstVariables(t));
  const firstVars = Array.from(termVarSets[0]);
  return firstVars.some((v) => termVarSets.every((set) => set.has(v)));
}

function checkFullyFactorizedForm(
  studentAst: MathAst,
  expectedFactorCount: number | undefined,
  defaultMistake: MistakeCode
): {
  valid: boolean;
  mistakeCode?: MistakeCode;
  detail?: { en: string; zh: string };
} {
  // Top-level sum/difference is expanded, not factorized!
  if (studentAst.kind === 'bin' && (studentAst.op === '+' || studentAst.op === '-')) {
    return {
      valid: false,
      mistakeCode: defaultMistake === 'PLY-05' ? 'PLY-05' : 'FAC-01',
      detail: {
        en: 'Your expression equals the target polynomial, but it is still in expanded sum/difference form. Write it as a complete product of factors.',
        zh: '你的答案與原多項式代數等價，但仍處於展開形式。請寫成完全因式分解的乘積形式。',
      },
    };
  }

  const factors = extractMultiplicativeFactors(studentAst);
  const variableFactors = factors.filter((f) => collectAstVariables(f).size > 0);

  // Check if any additive factor still holds an unextracted numerical HCF or common variable
  for (const factor of variableFactors) {
    if (factorHasCommonNumericGcd(factor)) {
      return {
        valid: false,
        mistakeCode: defaultMistake === 'PLY-05' ? 'PLY-05' : 'FAC-01',
        detail: {
          en: 'Algebraically equivalent, but one of your brackets still has a common numerical factor you can pull out!',
          zh: '答案代數等價，但其中一個括號內仍有可提取的數字公因數，分解尚未完全！',
        },
      };
    }
    if (factorHasCommonVariable(factor)) {
      return {
        valid: false,
        mistakeCode: defaultMistake === 'PLY-05' ? 'PLY-05' : 'FAC-01',
        detail: {
          en: 'Algebraically equivalent, but one of your brackets still contains a common variable factor to extract.',
          zh: '答案代數等價，但其中一個括號內仍可抽出未知數公因式。',
        },
      };
    }
  }

  if (expectedFactorCount !== undefined && variableFactors.length < expectedFactorCount) {
    return {
      valid: false,
      mistakeCode: defaultMistake === 'PLY-05' ? 'PLY-05' : 'FAC-01',
      detail: {
        en: 'Algebraically equivalent, but not yet completely factorized! Check whether one of your quadratic/grouped factors can be split further.',
        zh: '答案代數等價，但因式分解未完全！請檢查括號內是否仍有平方差或二次式可繼續分解。',
      },
    };
  }

  return { valid: true };
}

function hasUnexpandedBracketProduct(node: MathAst): boolean {
  if (node.kind === 'bin' && node.op === '*') {
    const leftIsSum = node.left.kind === 'bin' && (node.left.op === '+' || node.left.op === '-');
    const rightIsSum = node.right.kind === 'bin' && (node.right.op === '+' || node.right.op === '-');
    if (leftIsSum || rightIsSum) return true;
  }
  if (node.kind === 'bin' && node.op === '^') {
    if (node.left.kind === 'bin' && (node.left.op === '+' || node.left.op === '-')) {
      return true;
    }
  }
  if (node.kind === 'neg' || node.kind === 'sqrt') return hasUnexpandedBracketProduct(node.arg);
  if (node.kind === 'bin') {
    return hasUnexpandedBracketProduct(node.left) || hasUnexpandedBracketProduct(node.right);
  }
  return false;
}

function checkExpandedPolynomialForm(studentAst: MathAst): {
  valid: boolean;
  mistakeCode?: MistakeCode;
  detail?: { en: string; zh: string };
} {
  if (hasUnexpandedBracketProduct(studentAst)) {
    return {
      valid: false,
      mistakeCode: 'PLY-03',
      detail: {
        en: 'Algebraically equivalent, but expand all brackets and simplify into standard polynomial form.',
        zh: '答案代數等價，但請展開所有括號並化簡為標準多項式形式。',
      },
    };
  }
  return { valid: true };
}

function checkSimplifiedNumericForm(raw: string, studentAst: MathAst): {
  valid: boolean;
  detail?: { en: string; zh: string };
} {
  const cleaned = raw.trim().replace(/%$/, '').trim();
  // Reject unreduced arithmetic like 3 + 5 or 2 * 4
  if (
    studentAst.kind === 'bin' &&
    (studentAst.op === '+' || studentAst.op === '-' || studentAst.op === '*' || studentAst.op === '^')
  ) {
    return {
      valid: false,
      detail: {
        en: 'Your value is correct, but evaluate the arithmetic into a single simplified number or reduced fraction.',
        zh: '數值正確，但請將算式計算成最簡數字或最簡分數。',
      },
    };
  }
  // Check unreduced integer fraction like 6/8 or 4/2
  const fracMatch = cleaned.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (fracMatch) {
    const n = Math.abs(Number(fracMatch[1]));
    const d = Number(fracMatch[2]);
    if (d === 1 || gcd(n, d) > 1) {
      return {
        valid: false,
        detail: {
          en: 'Your value is correct, but reduce your fraction to lowest terms.',
          zh: '數值正確，但請將分數約至最簡形式。',
        },
      };
    }
  }
  return { valid: true };
}

// ── Wrong Pattern Matching ────────────────────────────────────────────────────

function detectWrongPatternCode(
  studentAst: MathAst,
  question: QuestionSpec
): MistakeCode {
  if (question.wrongPatterns) {
    for (const pattern of question.wrongPatterns) {
      try {
        const patternAst = parseMathExpression(pattern.expr);
        if (
          areExpressionsEquivalent(
            studentAst,
            patternAst,
            question.variables,
            question.domainPositiveVars
          )
        ) {
          return pattern.mistakeCode;
        }
      } catch {
        // Ignore unparseable pattern fallback
      }
    }
  }
  return question.defaultMistakeCode;
}

// ── Main Two-Layer Grader Entrypoint ──────────────────────────────────────────

export function gradeMcSelection(question: QuestionSpec, optionId: string): GradeResult {
  const chosen = question.options?.find((opt) => opt.id === optionId);
  if (!chosen) {
    return {
      status: 'invalid_syntax',
      layer1Equivalent: false,
      layer2FormValid: false,
      detectedMistakeCode: null,
      feedback: {
        en: 'Please choose one of the options before submitting.',
        zh: '提交前請先選擇一個選項。',
      },
    };
  }

  if (chosen.isCorrect) {
    return {
      status: 'correct',
      layer1Equivalent: true,
      layer2FormValid: true,
      detectedMistakeCode: null,
      feedback: {
        en: 'Exact match! Great Foundation accuracy.',
        zh: '完全正確！基礎概念紮實。',
      },
    };
  }

  return {
    status: 'incorrect',
    layer1Equivalent: false,
    layer2FormValid: false,
    detectedMistakeCode: chosen.mistakeCode ?? question.defaultMistakeCode,
    feedback: {
      en: 'That option matches a common HKDSE trap. Use the Socratic check below to diagnose why.',
      zh: '這個選項對應一項常見 HKDSE 陷阱。看看下方的蘇格拉底提示找出原因吧！',
    },
  };
}

export function gradeShortInput(question: QuestionSpec, rawInput: string): GradeResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    return {
      status: 'invalid_syntax',
      layer1Equivalent: false,
      layer2FormValid: false,
      detectedMistakeCode: null,
      feedback: {
        en: 'Please enter an answer before checking.',
        zh: '請先輸入答案再核對。',
      },
    };
  }

  // ── Case 1: Roots Set (e.g. "2, -3" or "x = 2 or x = -3") ───────────────────
  if (question.answerType === 'roots_set') {
    const parseRootList = (str: string): number[] => {
      const normalized = str
        .replace(/[−–—]/g, '-')
        .replace(/\b(or|and)\b/gi, ',')
        .replace(/[或及、;]/g, ',');
      const parts = normalized
        .split(',')
        .map((p) => p.trim().replace(/^[a-zA-Z]\s*=\s*/, '').trim())
        .filter(Boolean);
      if (parts.length === 0) throw new Error('No roots provided');
      const vals = parts.map((p) => {
        const ast = parseMathExpression(p);
        if (collectAstVariables(ast).size > 0) throw new Error('Root must be numeric');
        const v = evalAst(ast, {});
        if (!Number.isFinite(v)) throw new Error('Non-finite root');
        return v;
      });
      // Deduplicate near-equal roots
      const unique: number[] = [];
      for (const v of vals) {
        if (!unique.some((u) => approxEqual(u, v))) unique.push(v);
      }
      return unique.sort((a, b) => a - b);
    };

    let studentRoots: number[];
    let canonicalRoots: number[];
    try {
      studentRoots = parseRootList(trimmed);
      canonicalRoots = parseRootList(question.canonicalAnswer);
    } catch {
      return {
        status: 'invalid_syntax',
        layer1Equivalent: false,
        layer2FormValid: false,
        detectedMistakeCode: null,
        feedback: {
          en: 'Enter roots separated by a comma or "or", e.g. 2, -3 or -1/2, 4.',
          zh: '請用逗號或「or」分隔兩個根，例如：2, -3 或 -1/2, 4。',
        },
      };
    }

    const exactMatch =
      studentRoots.length === canonicalRoots.length &&
      studentRoots.every((r, idx) => approxEqual(r, canonicalRoots[idx]));

    if (exactMatch) {
      return {
        status: 'correct',
        layer1Equivalent: true,
        layer2FormValid: true,
        detectedMistakeCode: null,
        feedback: {
          en: 'All roots found accurately!',
          zh: '全部實根均準確無誤！',
        },
      };
    }

    // Targeted root mistake detection
    let detected: MistakeCode = question.defaultMistakeCode;
    if (
      studentRoots.length < canonicalRoots.length &&
      studentRoots.every((sr) => canonicalRoots.some((cr) => approxEqual(sr, cr)))
    ) {
      // Student found a strict subset of canonical roots!
      detected =
        question.defaultMistakeCode === 'QUD-04' ? 'QUD-04' : 'QUD-01';
    } else if (
      studentRoots.length === canonicalRoots.length &&
      studentRoots.every((sr) => canonicalRoots.some((cr) => approxEqual(sr, -cr)))
    ) {
      detected = 'QUD-02';
    }

    return {
      status: 'incorrect',
      layer1Equivalent: false,
      layer2FormValid: false,
      detectedMistakeCode: detected,
      feedback: {
        en: 'Not quite—double-check the signs and make sure no root was lost.',
        zh: '答案未完全正確——請檢查各根的正負號，並確認沒有漏掉任何一個根。',
      },
    };
  }

  // ── Case 2: Coordinate Pair "(h, k)" ────────────────────────────────────────
  if (question.answerType === 'coordinate') {
    const parseCoord = (str: string): [number, number] => {
      const cleaned = str.trim().replace(/^\(/, '').replace(/\)$/, '');
      const parts = cleaned.split(',').map((p) => p.trim());
      if (parts.length !== 2) throw new Error('Expected (x, y)');
      const x = evalAst(parseMathExpression(parts[0]), {});
      const y = evalAst(parseMathExpression(parts[1]), {});
      if (!Number.isFinite(x) || !Number.isFinite(y)) throw new Error('Non-finite coordinate');
      return [x, y];
    };

    let sCoord: [number, number];
    let cCoord: [number, number];
    try {
      sCoord = parseCoord(trimmed);
      cCoord = parseCoord(question.canonicalAnswer);
    } catch {
      return {
        status: 'invalid_syntax',
        layer1Equivalent: false,
        layer2FormValid: false,
        detectedMistakeCode: null,
        feedback: {
          en: 'Please enter coordinates as (x, y), e.g. (3, -5).',
          zh: '請以坐標格式 (x, y) 輸入，例如：(3, -5)。',
        },
      };
    }

    if (approxEqual(sCoord[0], cCoord[0]) && approxEqual(sCoord[1], cCoord[1])) {
      return {
        status: 'correct',
        layer1Equivalent: true,
        layer2FormValid: true,
        detectedMistakeCode: null,
        feedback: {
          en: 'Exact vertex coordinates!',
          zh: '頂點坐標完全正確！',
        },
      };
    }

    const flippedSign =
      (approxEqual(sCoord[0], -cCoord[0]) && approxEqual(sCoord[1], cCoord[1])) ||
      (approxEqual(sCoord[0], cCoord[0]) && approxEqual(sCoord[1], -cCoord[1]));

    return {
      status: 'incorrect',
      layer1Equivalent: false,
      layer2FormValid: false,
      detectedMistakeCode: flippedSign ? 'FUN-02' : question.defaultMistakeCode,
      feedback: {
        en: 'Check the sign of both coordinates carefully.',
        zh: '請仔細核對 $x$ 與 $y$ 坐標的正負號。',
      },
    };
  }

  // ── Case 3: Change of Subject Equation ("x = (d - b)/(a - c)") ──────────────
  if (question.answerType === 'equation_subject' && question.subjectVariable) {
    const subj = question.subjectVariable;
    const canonParts = question.canonicalAnswer.split('=');
    const canonRhsStr = canonParts.length === 2 ? canonParts[1].trim() : question.canonicalAnswer;

    let canonRhsAst: MathAst;
    try {
      canonRhsAst = parseMathExpression(canonRhsStr);
    } catch {
      throw new Error(`Invalid canonical formula: ${question.canonicalAnswer}`);
    }

    const eqParts = trimmed.split('=');
    if (eqParts.length > 2) {
      return {
        status: 'invalid_syntax',
        layer1Equivalent: false,
        layer2FormValid: false,
        detectedMistakeCode: null,
        feedback: {
          en: 'Please write a single equation or expression (at most one "=" sign).',
          zh: '請只輸入一條等式或代數式（最多一個「=」號）。',
        },
      };
    }

    // Student entered an equation LHS = RHS
    if (eqParts.length === 2) {
      let lhsAst: MathAst;
      let rhsAst: MathAst;
      try {
        lhsAst = parseMathExpression(eqParts[0]);
        rhsAst = parseMathExpression(eqParts[1]);
      } catch {
        return {
          status: 'invalid_syntax',
          layer1Equivalent: false,
          layer2FormValid: false,
          detectedMistakeCode: null,
          feedback: {
            en: 'Could not read your equation syntax—check matching brackets and operators.',
            zh: '無法解析你的等式語法——請檢查括號配對及運算符號。',
          },
        };
      }

      // Layer 1: Check whether LHS - RHS === 0 when subject is substituted by canonRhsAst
      const otherVars = Array.from(
        new Set([
          ...(question.variables ?? []).filter((v) => v !== subj),
          ...Array.from(collectAstVariables(canonRhsAst)).filter((v) => v !== subj),
          ...Array.from(collectAstVariables(lhsAst)).filter((v) => v !== subj),
          ...Array.from(collectAstVariables(rhsAst)).filter((v) => v !== subj),
        ])
      );
      const envs = buildProbeEnvs(otherVars, new Set(question.domainPositiveVars ?? []), 10);
      let validChecks = 0;
      let allZero = true;
      let nonTrivial = false;

      for (const baseEnv of envs) {
        const subjVal = evalAst(canonRhsAst, baseEnv);
        if (!Number.isFinite(subjVal)) continue;
        const fullEnv = { ...baseEnv, [subj]: subjVal };
        const diff = evalAst(lhsAst, fullEnv) - evalAst(rhsAst, fullEnv);
        if (!Number.isFinite(diff)) continue;
        if (!approxEqual(diff, 0)) {
          allZero = false;
          break;
        }
        // Reject trivial identities like 0 = 0 or a = a by perturbing subject slightly
        const perturbedDiff =
          evalAst(lhsAst, { ...baseEnv, [subj]: subjVal + 1.5 }) -
          evalAst(rhsAst, { ...baseEnv, [subj]: subjVal + 1.5 });
        if (Number.isFinite(perturbedDiff) && !approxEqual(perturbedDiff, 0)) {
          nonTrivial = true;
        }
        validChecks++;
      }

      const layer1Pass = allZero && validChecks >= 5 && nonTrivial;

      if (!layer1Pass) {
        // Check wrong patterns against whichever side does not look like bare subj
        const candidateSide = lhsAst.kind === 'var' && lhsAst.name === subj ? rhsAst : lhsAst;
        return {
          status: 'incorrect',
          layer1Equivalent: false,
          layer2FormValid: false,
          detectedMistakeCode: detectWrongPatternCode(candidateSide, question),
          feedback: {
            en: 'Your formula is not algebraically equivalent to the original equation.',
            zh: '你的公式與原方程並不代數等價，請檢查移項或符號運算。',
          },
        };
      }

      // Layer 2: Verify target subject is cleanly isolated alone on one side and absent on the other
      const lhsIsolated =
        lhsAst.kind === 'var' &&
        lhsAst.name === subj &&
        !collectAstVariables(rhsAst).has(subj);
      const rhsIsolated =
        rhsAst.kind === 'var' &&
        rhsAst.name === subj &&
        !collectAstVariables(lhsAst).has(subj);

      if (!lhsIsolated && !rhsIsolated) {
        return {
          status: 'wrong_form',
          layer1Equivalent: true,
          layer2FormValid: false,
          detectedMistakeCode: 'IND-05',
          feedback: {
            en: 'Algebraically equivalent, but not yet solved for the requested subject!',
            zh: '你的等式代數等價，但尚未將指定主項完全獨立於等號一邊！',
          },
          formDetail: {
            en: `Your equation is valid, but $${subj}$ must stand completely alone on one side and must not appear on the other side.`,
            zh: `你的等式正確，但必須把 $${subj}$ 單獨留在等號其中一邊，另一邊不能再出現 $${subj}$。`,
          },
        };
      }

      return {
        status: 'correct',
        layer1Equivalent: true,
        layer2FormValid: true,
        detectedMistakeCode: null,
        feedback: {
          en: `Perfect! $${subj}$ is accurately isolated.`,
          zh: `完全正確！已準確將 $${subj}$ 變為主項。`,
        },
      };
    }

    // Student entered only the RHS expression without "x ="
    let studentExprAst: MathAst;
    try {
      studentExprAst = parseMathExpression(trimmed);
    } catch {
      return {
        status: 'invalid_syntax',
        layer1Equivalent: false,
        layer2FormValid: false,
        detectedMistakeCode: null,
        feedback: {
          en: 'Could not read your expression—check parentheses and division signs.',
          zh: '無法解析你的算式——請檢查括號與除號寫法。',
        },
      };
    }

    const exprEquiv = areExpressionsEquivalent(
      studentExprAst,
      canonRhsAst,
      question.variables,
      question.domainPositiveVars
    );

    if (!exprEquiv) {
      // Check if they accidentally left the subject variable inside their RHS expression
      if (collectAstVariables(studentExprAst).has(subj)) {
        return {
          status: 'incorrect',
          layer1Equivalent: false,
          layer2FormValid: false,
          detectedMistakeCode: 'IND-05',
          feedback: {
            en: `Your expression still contains $${subj}$—remember to isolate $${subj}$ completely.`,
            zh: `你的答案仍含有 $${subj}$——請先將所有含 $${subj}$ 的項移到同一邊並抽公因式。`,
          },
        };
      }
      return {
        status: 'incorrect',
        layer1Equivalent: false,
        layer2FormValid: false,
        detectedMistakeCode: detectWrongPatternCode(studentExprAst, question),
        feedback: {
          en: 'Not algebraically equivalent—check your transposition signs and fractions.',
          zh: '與正確答案不等價——請檢查移項變號與分式化簡。',
        },
      };
    }

    return {
      status: 'correct',
      layer1Equivalent: true,
      layer2FormValid: true,
      detectedMistakeCode: null,
      feedback: {
        en: `Perfect! $${subj}$ is accurately expressed.`,
        zh: `完全正確！已準確寫出主項 $${subj}$ 的表達式。`,
      },
    };
  }

  // ── Case 4: Standard Algebraic Expression or Numeric Value ──────────────────
  let studentStr = trimmed;
  let canonicalStr = question.canonicalAnswer;

  if (question.requiredForm === 'percentage') {
    studentStr = studentStr.replace(/%$/, '').trim();
    canonicalStr = canonicalStr.replace(/%$/, '').trim();
  }

  // Strip optional leading "y =" or "f(x) =" when student writes full equation for an expression answer
  if (question.answerType === 'expression' && studentStr.includes('=')) {
    const parts = studentStr.split('=');
    if (parts.length === 2) {
      studentStr = parts[1].trim();
    }
  }

  let studentAst: MathAst;
  let canonicalAst: MathAst;
  try {
    studentAst = parseMathExpression(studentStr);
    canonicalAst = parseMathExpression(canonicalStr);
  } catch {
    return {
      status: 'invalid_syntax',
      layer1Equivalent: false,
      layer2FormValid: false,
      detectedMistakeCode: null,
      feedback: {
        en: 'Could not read your math syntax. Check parentheses, exponents (e.g. x^2), and fractions (e.g. 3/4).',
        zh: '無法解析你的數學語法，請檢查括號、指數（例如 x^2）及分數（例如 3/4）的輸入。',
      },
    };
  }

  // Layer 1: Algebraic Equivalence
  const layer1Pass = areExpressionsEquivalent(
    studentAst,
    canonicalAst,
    question.variables,
    question.domainPositiveVars
  );

  if (!layer1Pass) {
    return {
      status: 'incorrect',
      layer1Equivalent: false,
      layer2FormValid: false,
      detectedMistakeCode: detectWrongPatternCode(studentAst, question),
      feedback: {
        en: 'Not algebraically equivalent to the answer. Check the Socratic hint below to find the slip.',
        zh: '你的答案與正確答案並不等價。試試下方的蘇格拉底提示找出關鍵步驟！',
      },
    };
  }

  // Layer 2: Structural / Form Check
  if (question.requiredForm === 'positive_indices') {
    const formCheck = checkPositiveIndicesForm(studentAst);
    if (!formCheck.valid) {
      return {
        status: 'wrong_form',
        layer1Equivalent: true,
        layer2FormValid: false,
        detectedMistakeCode: formCheck.mistakeCode ?? 'IND-02',
        feedback: {
          en: 'Algebraically equivalent — adjust to positive indices only!',
          zh: '數值／代數等價——請轉換為正指數最簡形式！',
        },
        formDetail: formCheck.detail,
      };
    }
  }

  if (question.requiredForm === 'fully_factorized') {
    const formCheck = checkFullyFactorizedForm(
      studentAst,
      question.expectedFactorCount,
      question.defaultMistakeCode
    );
    if (!formCheck.valid) {
      return {
        status: 'wrong_form',
        layer1Equivalent: true,
        layer2FormValid: false,
        detectedMistakeCode: formCheck.mistakeCode ?? 'FAC-01',
        feedback: {
          en: 'Algebraically equivalent — factorize completely!',
          zh: '代數等價——請將所有因式分解到底！',
        },
        formDetail: formCheck.detail,
      };
    }
  }

  if (question.requiredForm === 'expanded_polynomial') {
    const formCheck = checkExpandedPolynomialForm(studentAst);
    if (!formCheck.valid) {
      return {
        status: 'wrong_form',
        layer1Equivalent: true,
        layer2FormValid: false,
        detectedMistakeCode: formCheck.mistakeCode ?? 'PLY-03',
        feedback: {
          en: 'Algebraically equivalent — expand completely into standard polynomial form!',
          zh: '代數等價——請展開括號並寫成標準多項式！',
        },
        formDetail: formCheck.detail,
      };
    }
  }

  if (question.requiredForm === 'simplified_numeric') {
    const formCheck = checkSimplifiedNumericForm(studentStr, studentAst);
    if (!formCheck.valid) {
      return {
        status: 'wrong_form',
        layer1Equivalent: true,
        layer2FormValid: false,
        detectedMistakeCode: null,
        feedback: {
          en: 'Right value — simplify your final number or fraction!',
          zh: '數值正確——請化簡為最簡數值或分數！',
        },
        formDetail: formCheck.detail,
      };
    }
  }

  return {
    status: 'correct',
    layer1Equivalent: true,
    layer2FormValid: true,
    detectedMistakeCode: null,
    feedback: {
      en: 'Algebraically equivalent and in the exact required form!',
      zh: '數值等價且表達形式完全符合要求！',
    },
  };
}

/**
 * Deterministic grader for Drag-and-Drop / Tap-to-Slot mathematical tile questions.
 * Supports order-insensitive slot groups (e.g., factor pairs (x-3)(x+3) or quadratic roots)
 * and extracts the exact HKDSE MistakeCode from any placed distractor tile.
 */
export function gradeDragDropPlacement(
  question: QuestionSpec,
  placedTileIds: Record<string, string | null>
): GradeResult {
  const spec = question.dragDrop;
  if (!spec || spec.slots.length === 0) {
    return {
      status: 'invalid_syntax',
      layer1Equivalent: false,
      layer2FormValid: false,
      detectedMistakeCode: null,
      feedback: {
        en: 'Interactive tile specification is missing.',
        zh: '缺少互動拼題設定。',
      },
    };
  }

  // Ensure every slot has a tile placed
  const missingSlot = spec.slots.find((s) => !placedTileIds[s.id]);
  if (missingSlot) {
    return {
      status: 'invalid_syntax',
      layer1Equivalent: false,
      layer2FormValid: false,
      detectedMistakeCode: null,
      feedback: {
        en: 'Place a tile in every answer slot before checking.',
        zh: '請先填滿所有答案方格再核對。',
      },
    };
  }

  const tileMap = new Map(spec.tiles.map((t) => [t.id, t]));
  const groupedSlots = new Map<string, typeof spec.slots>();
  const singleSlots: typeof spec.slots = [];

  for (const slot of spec.slots) {
    if (slot.orderInsensitiveGroup) {
      const list = groupedSlots.get(slot.orderInsensitiveGroup) ?? [];
      list.push(slot);
      groupedSlots.set(slot.orderInsensitiveGroup, list);
    } else {
      singleSlots.push(slot);
    }
  }

  let allCorrect = true;
  let detectedCode: MistakeCode | null = null;

  // 1. Check strict positional slots
  for (const slot of singleSlots) {
    const placedId = placedTileIds[slot.id]!;
    if (!slot.acceptedTileIds.includes(placedId)) {
      allCorrect = false;
      const tile = tileMap.get(placedId);
      if (!detectedCode && tile?.mistakeCode) {
        detectedCode = tile.mistakeCode;
      }
    }
  }

  // 2. Check order-insensitive groups (every required tile placed once across the group's slots)
  for (const slots of groupedSlots.values()) {
    const placedIds = slots.map((s) => placedTileIds[s.id]!);
    const expectedSet = new Set(slots[0].acceptedTileIds);
    const placedSet = new Set(placedIds);

    const groupMatch =
      placedIds.length === expectedSet.size &&
      placedSet.size === expectedSet.size &&
      Array.from(expectedSet).every((id) => placedSet.has(id));

    if (!groupMatch) {
      allCorrect = false;
      for (const pid of placedIds) {
        const tile = tileMap.get(pid);
        if (!detectedCode && tile?.mistakeCode) {
          detectedCode = tile.mistakeCode;
        }
      }
    }
  }

  if (allCorrect) {
    return {
      status: 'correct',
      layer1Equivalent: true,
      layer2FormValid: true,
      detectedMistakeCode: null,
      feedback: {
        en: 'Exact match! Every mathematical tile is placed cleanly.',
        zh: '完全正確！每個數學方塊都準確就位。',
      },
    };
  }

  return {
    status: 'incorrect',
    layer1Equivalent: false,
    layer2FormValid: false,
    detectedMistakeCode: detectedCode ?? question.defaultMistakeCode,
    feedback: {
      en: 'Not quite — check the highlighted tiles or tap a hint below and rearrange.',
      zh: '尚差一點——檢查下方提示，並點按方格重新調整方塊位置。',
    },
  };
}

