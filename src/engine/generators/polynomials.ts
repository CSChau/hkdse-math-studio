import type { QuestionFormat, QuestionSpec, Tier } from '../../types';
import {
  buildMcOptions,
  formatLinearFactor,
  formatPoly,
  gcd,
  pick,
  randInt,
  type Rng,
} from '../mathUtils';

function tier1(format: QuestionFormat, rng: Rng): QuestionSpec {
  // Subtract two quadratic polynomials: (a1 x^2 + b1 x + c1) - (a2 x^2 + b2 x + c2)
  const a1 = randInt(3, 7, rng);
  const b1 = randInt(-5, 6, rng);
  const c1 = randInt(-7, 7, rng);
  const a2 = randInt(1, a1 - 1, rng);
  const b2 = pick([-6, -5, -4, -3, -2, -1] as const, rng); // negative so subtraction sign error PLY-03 is tested!
  const c2 = pick([-6, -4, -3, -2, 2, 3, 5] as const, rng);

  const p1 = formatPoly([a1, b1, c1], 'x');
  const p2 = formatPoly([a2, b2, c2], 'x');
  const resCoeffs = [a1 - a2, b1 - b2, c1 - c2];
  const correctLatex = formatPoly(resCoeffs, 'x');
  const correctPlain = correctLatex.replace(/\s+/g, '');
  const wrongSignB = formatPoly([a1 - a2, b1 + b2, c1 - c2], 'x');
  const wrongSignBoth = formatPoly([a1 - a2, b1 + b2, c1 + c2], 'x');
  const wrongAdd = formatPoly([a1 + a2, b1 + b2, c1 + c2], 'x');

  return {
    id: `ply-t1-sub-${a1}-${b1}-${c1}-${a2}-${b2}-${c2}`,
    templateId: 'ply-t1-subtract',
    seedKey: `ply-t1-sub:${a1}:${b1}:${c1}:${a2}:${b2}:${c2}`,
    nodeId: 'polynomials',
    tier: 1,
    format,
    topicTag: { en: 'Polynomial Subtraction', zh: '多項式減法運算' },
    prompt: {
      en: `Simplify $(${p1}) - (${p2})$ in descending powers of $x$.`,
      zh: `化簡 $(${p1}) - (${p2})$，並按 $x$ 的降冪排列。`,
    },
    inputPlaceholder: { en: `e.g. ${correctPlain}`, zh: `例如 ${correctPlain}` },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: wrongSignB, mistakeCode: 'PLY-03' },
        { latex: wrongSignBoth, mistakeCode: 'PLY-03' },
        { latex: wrongAdd, mistakeCode: 'PLY-03' },
      ],
      rng
    ),
    answerType: 'expression',
    canonicalAnswer: correctPlain,
    canonicalLatex: correctLatex,
    requiredForm: 'expanded_polynomial',
    variables: ['x'],
    wrongPatterns: [
      { expr: wrongSignB, mistakeCode: 'PLY-03' },
      { expr: wrongSignBoth, mistakeCode: 'PLY-03' },
    ],
    defaultMistakeCode: 'PLY-03',
    conceptualNudge: {
      en: 'Distribute the minus sign to EVERY term inside the second bracket before collecting like powers of $x$.',
      zh: '去括號時必須把負號分配給第二個括號內的每一項（特別注意負負得正），再合併同類項！',
    },
    checkpointPrompt: {
      en: `Check the $x$ term carefully: $${b1}x - (${b2}x) = ${b1 - b2}x$, and the constant term: $${c1} - (${c2}) = ${c1 - c2}$.`,
      zh: `核對一次項：$${b1}x - (${b2}x) = ${b1 - b2}x$；常數項：$${c1} - (${c2}) = ${c1 - c2}$。`,
    },
    workedSteps: [
      {
        en: `Remove brackets: $${p1} - ${a2}x^2 + ${Math.abs(b2)}x ${c2 > 0 ? `- ${c2}` : `+ ${Math.abs(c2)}`}$.`,
        zh: `展開括號並變號：$${p1} - ${a2}x^2 + ${Math.abs(b2)}x ${c2 > 0 ? `- ${c2}` : `+ ${Math.abs(c2)}`}$。`,
      },
      {
        en: `Collect like terms: $${correctLatex}$.`,
        zh: `合併同類項得 $${correctLatex}$。`,
      },
    ],
  };
}

function tier2(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Coefficient of x^2 in (px + q)(ax^2 + bx + c) = p*b + q*a
    const p = randInt(2, 5, rng);
    const q = pick([-5, -4, -3, -2, 2, 3, 4] as const, rng);
    const a = randInt(1, 4, rng);
    const b = pick([-5, -3, -2, 2, 3, 4, 5] as const, rng);
    const c = pick([-6, -4, -2, 2, 3, 5] as const, rng);
    const ans = p * b + q * a;
    const wrongPartial = p * b;
    const wrongSign = p * b - q * a;
    const wrongConst = p * c + q * b;
    const binLatex = formatLinearFactor(p, q, 'x');
    const triLatex = `(${formatPoly([a, b, c], 'x')})`;

    return {
      id: `ply-t2-coeff-${p}-${q}-${a}-${b}-${c}`,
      templateId: 'ply-t2-expansion-coeff',
      seedKey: `ply-t2-coeff:${p}:${q}:${a}:${b}:${c}`,
      nodeId: 'polynomials',
      tier: 2,
      format,
      topicTag: { en: 'Polynomial Expansion Coefficients', zh: '多項式展開係數' },
      prompt: {
        en: `Find the **coefficient of $x^2$** in the expansion of $${binLatex}${triLatex}$.`,
        zh: `求展開式 $${binLatex}${triLatex}$ 中 **$x^2$ 項的係數**。`,
      },
      inputPlaceholder: { en: `e.g. ${ans}`, zh: `例如 ${ans}` },
      options: buildMcOptions(
        `${ans}`,
        [
          { latex: `${wrongSign}`, mistakeCode: 'PLY-03' },
          { latex: `${wrongPartial}`, mistakeCode: 'PLY-03' },
          { latex: `${wrongConst}`, mistakeCode: 'PLY-04' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${ans}`,
      canonicalLatex: `${ans}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [
        { expr: `${wrongSign}`, mistakeCode: 'PLY-03' },
        { expr: `${wrongPartial}`, mistakeCode: 'PLY-03' },
      ],
      defaultMistakeCode: 'PLY-03',
      conceptualNudge: {
        en: 'You do not need to expand every single term—pick only the cross-pairs whose powers of $x$ multiply to $x^2$!',
        zh: '無需逐項完全展開！只需找出兩個相乘後會產生 $x^2$ 項的配對再相加即可。',
      },
      checkpointPrompt: {
        en: `The two $x^2$ contributions are $(${p}x)(${b}x)$ and $(${q})(${a}x^2)$. Add $${p * b} + (${q * a})$.`,
        zh: `產生 $x^2$ 項的兩組乘積是 $(${p}x)(${b}x) = ${p * b}x^2$ 與 $(${q})(${a}x^2) = ${q * a}x^2$，相加即可！`,
      },
      workedSteps: [
        {
          en: `Pair terms forming $x^2$: $(${p}x)(${b}x) + (${q})(${a}x^2) = (${p * b} + ${q * a})x^2$.`,
          zh: `配對 $x^2$ 項：$(${p}x)(${b}x) + (${q})(${a}x^2) = (${p * b} + ${q * a})x^2$。`,
        },
        {
          en: `Therefore the coefficient of $x^2$ is $${ans}$.`,
          zh: `因此 $x^2$ 項的係數為 $${ans}$。`,
        },
      ],
    };
  }

  // Variant 1: Basic Remainder Theorem dividing by (x - r) or (x + r)
  const r = pick([-3, -2, -1, 1, 2, 3] as const, rng);
  const a = randInt(1, 3, rng);
  const b = pick([-5, -3, -2, 2, 3, 4] as const, rng);
  const c = randInt(-6, 7, rng);
  const poly = formatPoly([a, b, 0, c], 'x');
  const divisor = formatLinearFactor(1, -r, 'x');
  const rem = a * r * r * r + b * r * r + c;
  const wrongSignRem = a * (-r) * (-r) * (-r) + b * (-r) * (-r) + c;

  return {
    id: `ply-t2-rem-${a}-${b}-${c}-${r}`,
    templateId: 'ply-t2-remainder-basic',
    seedKey: `ply-t2-rem:${a}:${b}:${c}:${r}`,
    nodeId: 'polynomials',
    tier: 2,
    format,
    topicTag: { en: 'Remainder Theorem', zh: '餘式定理' },
    prompt: {
      en: `Find the **remainder** when $f(x) = ${poly}$ is divided by $${divisor}$.`,
      zh: `求多項式 $f(x) = ${poly}$ 除以 $${divisor}$ 時的**餘數**。`,
    },
    inputPlaceholder: { en: `e.g. ${rem}`, zh: `例如 ${rem}` },
    options: buildMcOptions(
      `${rem}`,
      [
        { latex: `${wrongSignRem !== rem ? wrongSignRem : rem + 4}`, mistakeCode: 'PLY-01' },
        { latex: `${c}`, mistakeCode: 'PLY-03' },
        { latex: `${rem - 2 * a * r}`, mistakeCode: 'PLY-01' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${rem}`,
    canonicalLatex: `${rem}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [{ expr: `${wrongSignRem}`, mistakeCode: 'PLY-01' }],
    defaultMistakeCode: 'PLY-01',
    conceptualNudge: {
      en: `By the Remainder Theorem, set the divisor $${divisor} = 0$ first to find the value of $x$ to substitute into $f(x)$.`,
      zh: `運用餘式定理：先令除式 $${divisor} = 0$ 找出應代入 $f(x)$ 的 $x$ 值！`,
    },
    checkpointPrompt: {
      en: `Divisor $= 0 \\Rightarrow x = ${r}$. Compute $f(${r}) = ${a}(${r})^3 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}(${r})^2 ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`}$.`,
      zh: `令除式為零得 $x = ${r}$，代入計算 $f(${r})$ 即可求得餘數。`,
    },
    workedSteps: [
      {
        en: `By the Remainder Theorem, remainder $= f(${r})$.`,
        zh: `由餘式定理，餘數 $= f(${r})$。`,
      },
      {
        en: `$f(${r}) = ${a}(${r})^3 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}(${r})^2 ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = ${rem}$.`,
        zh: `代入運算得餘數 $= ${rem}$。`,
      },
    ],
  };
}

function tier3(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Remainder Theorem with (ax - b) guaranteeing exact integer remainder
    // Let f(x) = a^2 x^2 + a p x + q -> f(b/a) = b^2 + p b + q
    const a = pick([2, 3] as const, rng);
    const bCandidates = [-5, -4, -2, -1, 1, 2, 4, 5].filter((v) => gcd(a, Math.abs(v)) === 1);
    const b = pick(bCandidates, rng);
    const p = pick([-4, -3, -2, 2, 3, 4] as const, rng);
    const q = randInt(-7, 8, rng);
    const poly = formatPoly([a * a, a * p, q], 'x');
    const divisor = formatLinearFactor(a, -b, 'x');
    const rem = b * b + p * b + q;
    const wrongNoDivA = a * a * b * b + a * p * b + q;
    const wrongSign = b * b - p * b + q;
    const fracLatex = b < 0 ? `-\\frac{${Math.abs(b)}}{${a}}` : `\\frac{${b}}{${a}}`;

    return {
      id: `ply-t3-axb-${a}-${b}-${p}-${q}`,
      templateId: 'ply-t3-general-remainder',
      seedKey: `ply-t3-axb:${a}:${b}:${p}:${q}`,
      nodeId: 'polynomials',
      tier: 3,
      format,
      topicTag: { en: 'Remainder Theorem · (ax - b)', zh: '餘式定理・一般除式 (ax - b)' },
      prompt: {
        en: `Find the **remainder** when $f(x) = ${poly}$ is divided by $${divisor}$.`,
        zh: `求多項式 $f(x) = ${poly}$ 除以 $${divisor}$ 時的**餘數**。`,
      },
      inputPlaceholder: { en: `e.g. ${rem}`, zh: `例如 ${rem}` },
      options: buildMcOptions(
        `${rem}`,
        [
          { latex: `${wrongNoDivA}`, mistakeCode: 'PLY-02' },
          { latex: `${wrongSign !== rem ? wrongSign : rem + 3}`, mistakeCode: 'PLY-01' },
          { latex: `${q}`, mistakeCode: 'PLY-03' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${rem}`,
      canonicalLatex: `${rem}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [
        { expr: `${wrongNoDivA}`, mistakeCode: 'PLY-02' },
        { expr: `${wrongSign}`, mistakeCode: 'PLY-01' },
      ],
      defaultMistakeCode: 'PLY-02',
      conceptualNudge: {
        en: `Set $${divisor} = 0$ carefully—don't forget to divide by the leading coefficient $${a}$ before substituting into $f(x)$!`,
        zh: `令除式 $${divisor} = 0$ 解出 $x$——千萬別忘記除以首項係數 $${a}$！`,
      },
      checkpointPrompt: {
        en: `Solving $${divisor} = 0$ gives $x = ${fracLatex}$. Substitute $x = ${fracLatex}$ into $${poly}$.`,
        zh: `由 $${divisor} = 0$ 得 $x = ${fracLatex}$，代入 $f\\!\\left(${fracLatex}\\right)$ 化簡即可。`,
      },
      workedSteps: [
        {
          en: `Set $${divisor} = 0 \\Rightarrow x = ${fracLatex}$.`,
          zh: `令 $${divisor} = 0 \\Rightarrow x = ${fracLatex}$。`,
        },
        {
          en: `Remainder $= f\\!\\left(${fracLatex}\\right) = ${a * a}\\left(${fracLatex}\\right)^2 ${a * p >= 0 ? '+' : '-'} ${Math.abs(a * p)}\\left(${fracLatex}\\right) ${q >= 0 ? `+ ${q}` : `- ${Math.abs(q)}`} = ${b * b} ${p * b >= 0 ? `+ ${p * b}` : `- ${Math.abs(p * b)}`} ${q >= 0 ? `+ ${q}` : `- ${Math.abs(q)}`} = ${rem}$.`,
          zh: `代入運算得餘數 $= ${b * b} ${p * b >= 0 ? `+ ${p * b}` : `- ${Math.abs(p * b)}`} ${q >= 0 ? `+ ${q}` : `- ${Math.abs(q)}`} = ${rem}$。`,
        },
      ],
    };
  }

  // Variant 1: Factor Theorem to find unknown k in f(x) = x^3 + a x^2 + k x + c
  const r = pick([-3, -2, -1, 1, 2, 3] as const, rng);
  const a = randInt(-3, 4, rng);
  const k = pick([-7, -5, -4, -3, -2, 2, 3, 4, 5, 6] as const, rng);
  const c = -(r * r * r + a * r * r + k * r);
  const divisor = formatLinearFactor(1, -r, 'x');
  const ax2Part = a === 0 ? '' : a > 0 ? ` + ${a === 1 ? '' : a}x^2` : ` - ${a === -1 ? '' : Math.abs(a)}x^2`;
  const cPart = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
  const fnLatex = `f(x) = x^3${ax2Part} + kx${cPart}`;

  return {
    id: `ply-t3-fac-${r}-${a}-${k}`,
    templateId: 'ply-t3-factor-theorem-k',
    seedKey: `ply-t3-fac:${r}:${a}:${k}`,
    nodeId: 'polynomials',
    tier: 3,
    format,
    topicTag: { en: 'Factor Theorem', zh: '因式定理求未知數' },
    prompt: {
      en: `If $${divisor}$ is a **factor** of $${fnLatex}$, find the value of $k$.`,
      zh: `若 $${divisor}$ 是 $${fnLatex}$ 的**因式**，求常數 $k$ 的值。`,
    },
    inputPlaceholder: { en: `e.g. ${k}`, zh: `例如 ${k}` },
    options: buildMcOptions(
      `${k}`,
      [
        { latex: `${-k}`, mistakeCode: 'PLY-01' },
        { latex: `${k + 2 * a}`, mistakeCode: 'PLY-01' },
        { latex: `${k - r}`, mistakeCode: 'PLY-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${k}`,
    canonicalLatex: `${k}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [{ expr: `${-k}`, mistakeCode: 'PLY-01' }],
    defaultMistakeCode: 'PLY-01',
    conceptualNudge: {
      en: `By the Factor Theorem, since $${divisor}$ is a factor of $f(x)$, the remainder $f(${r})$ must equal $0$.`,
      zh: `根據因式定理，若 $${divisor}$ 是 $f(x)$ 的因式，則代入 $x = ${r}$ 時必有 $f(${r}) = 0$。`,
    },
    checkpointPrompt: {
      en: `Evaluate $f(${r}) = 0$: $(${r})^3${a !== 0 ? ` ${a > 0 ? '+' : '-'} ${Math.abs(a)}(${r})^2` : ''} + (${r})k${cPart} = 0$. Solve for $k$.`,
      zh: `列式 $f(${r}) = 0$，即 $${r * r * r + a * r * r + c} + (${r})k = 0$，移項解出 $k$。`,
    },
    workedSteps: [
      {
        en: `By the Factor Theorem, $f(${r}) = 0$.`,
        zh: `由因式定理，$f(${r}) = 0$。`,
      },
      {
        en: `$(${r})^3${a !== 0 ? ` ${a > 0 ? '+' : '-'} ${Math.abs(a)}(${r})^2` : ''} + ${r}k${cPart} = 0 \\Rightarrow ${r}k = ${k * r} \\Rightarrow k = ${k}$.`,
        zh: `代入化簡得 $${r}k = ${k * r} \\Rightarrow k = ${k}$。`,
      },
    ],
  };
}

function tier4(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // HKDSE Polynomial Identity: x^2 + px + q === (x + A)(x - m) + B -> find B
    const A = pick([-5, -4, -3, -2, 2, 3, 4, 5] as const, rng);
    const m = randInt(2, 6, rng);
    const B = pick([-9, -7, -5, -4, -3, 3, 4, 5, 7, 9] as const, rng);
    const p = A - m;
    const q = -A * m + B;
    const lhs = formatPoly([1, p, q], 'x');
    const wrongB = q;
    const wrongSignB = q - A * m;

    return {
      id: `ply-t4-id-${A}-${m}-${B}`,
      templateId: 'ply-t4-identity',
      seedKey: `ply-t4-id:${A}:${m}:${B}`,
      nodeId: 'polynomials',
      tier: 4,
      format,
      topicTag: { en: 'Polynomial Identities', zh: '多項式恆等式比較係數' },
      prompt: {
        en: `If $${lhs} \\equiv (x + A)(x - ${m}) + B$, where $A$ and $B$ are constants, find the value of $B$.`,
        zh: `若 $${lhs} \\equiv (x + A)(x - ${m}) + B$，其中 $A$ 與 $B$ 為常數，求 $B$ 的值。`,
      },
      inputPlaceholder: { en: `e.g. ${B}`, zh: `例如 ${B}` },
      options: buildMcOptions(
        `${B}`,
        [
          { latex: `${wrongB !== B ? wrongB : B + 3}`, mistakeCode: 'PLY-04' },
          { latex: `${wrongSignB !== B ? wrongSignB : B - 4}`, mistakeCode: 'PLY-04' },
          { latex: `${A}`, mistakeCode: 'PLY-04' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${B}`,
      canonicalLatex: `${B}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [
        { expr: `${wrongB}`, mistakeCode: 'PLY-04' },
        { expr: `${A}`, mistakeCode: 'PLY-04' },
      ],
      defaultMistakeCode: 'PLY-04',
      conceptualNudge: {
        en: `Expand the right-hand side to compare coefficients of $x$ and constants—or even faster, substitute $x = ${m}$ directly into both sides!`,
        zh: `你可以展開右方並比較同類項係數，或者更快捷：直接代入 $x = ${m}$ 令括號 $(x - ${m})$ 變為 $0$！`,
      },
      checkpointPrompt: {
        en: `Comparing $x$ terms gives $A - ${m} = ${p} \\Rightarrow A = ${A}$. Now match constant terms: $-${m}A + B = ${q}$.`,
        zh: `比較 $x$ 係數得 $A - ${m} = ${p} \\Rightarrow A = ${A}$；再比較常數項 $-${m}A + B = ${q}$ 即得 $B$！`,
      },
      workedSteps: [
        {
          en: `Shortcut (substitution): put $x = ${m}$ into both sides so $(x + A)(x - ${m}) = 0$.`,
          zh: `快捷代入法：令 $x = ${m}$，右方 $(x + A)(x - ${m})$ 立即變為 $0$。`,
        },
        {
          en: `$B = (${m})^2 ${p >= 0 ? '+' : '-'} ${Math.abs(p)}(${m}) ${q >= 0 ? `+ ${q}` : `- ${Math.abs(q)}`} = ${B}$.`,
          zh: `故 $B = (${m})^2 ${p >= 0 ? '+' : '-'} ${Math.abs(p)}(${m}) ${q >= 0 ? `+ ${q}` : `- ${Math.abs(q)}`} = ${B}$。`,
        },
      ],
    };
  }

  // Variant 1: Polynomial Division Quotient: divide f(x) = (x - r)(ax + b) + R by (x - r) -> find quotient ax + b
  const r = pick([-3, -2, -1, 1, 2, 3] as const, rng);
  const a = randInt(2, 4, rng);
  const b = pick([-5, -4, -3, -2, 2, 3, 4, 5] as const, rng);
  const R = pick([-6, -4, -3, 3, 4, 5, 7] as const, rng);
  // (x - r)(ax + b) + R = a x^2 + (b - ar) x + (R - br)
  const poly = formatPoly([a, b - a * r, R - b * r], 'x');
  const divisor = formatLinearFactor(1, -r, 'x');
  const quotientLatex = formatPoly([a, b], 'x');
  const quotientPlain = quotientLatex.replace(/\s+/g, '');

  return {
    id: `ply-t4-div-${a}-${b}-${r}-${R}`,
    templateId: 'ply-t4-division-quotient',
    seedKey: `ply-t4-div:${a}:${b}:${r}:${R}`,
    nodeId: 'polynomials',
    tier: 4,
    format,
    topicTag: { en: 'Polynomial Long Division', zh: '多項式長除法求商式' },
    prompt: {
      en: `Find the **quotient** when $${poly}$ is divided by $${divisor}$.`,
      zh: `求多項式 $${poly}$ 除以 $${divisor}$ 時所得的**商式**。`,
    },
    inputPlaceholder: { en: `e.g. ${quotientPlain}`, zh: `例如 ${quotientPlain}` },
    options: buildMcOptions(
      quotientLatex,
      [
        { latex: formatPoly([a, -b], 'x'), mistakeCode: 'PLY-03' },
        { latex: formatPoly([a, b - 2 * a * r], 'x'), mistakeCode: 'PLY-03' },
        { latex: `${R}`, mistakeCode: 'PLY-04' },
      ],
      rng
    ),
    answerType: 'expression',
    canonicalAnswer: quotientPlain,
    canonicalLatex: quotientLatex,
    requiredForm: 'expanded_polynomial',
    variables: ['x'],
    wrongPatterns: [{ expr: formatPoly([a, -b], 'x'), mistakeCode: 'PLY-03' }],
    defaultMistakeCode: 'PLY-03',
    conceptualNudge: {
      en: `Use polynomial long division (or compare coefficients in $${poly} = ${divisor}(ax + b) + R$) to determine the linear quotient.`,
      zh: `利用長除法，或寫成除法算式 $${poly} = ${divisor}(ax + b) + R$ 比較係數求出商式。`,
    },
    checkpointPrompt: {
      en: `The first term of the quotient is $${a}x$. Multiply $${a}x \\cdot ${divisor} = ${formatPoly([a, -a * r, 0], 'x')}$ and subtract carefully from the dividend.`,
      zh: `商式首項為 $${a}x$，將原式減去 $${a}x${divisor} = ${formatPoly([a, -a * r, 0], 'x')}$，再看餘下一次項！`,
    },
    workedSteps: [
      {
        en: `Divide leading term: $${a}x^2 \\div x = ${a}x$. Subtract $${a}x${divisor} = ${formatPoly([a, -a * r, 0], 'x')}$ to leave $${formatPoly([b, R - b * r], 'x')}$.`,
        zh: `首項相除得 $${a}x$，相減後剩下 $${formatPoly([b, R - b * r], 'x')}$。`,
      },
      {
        en: `Divide $${b}x \\div x = ${b}$, leaving remainder $${R}$. Thus the quotient is $${quotientLatex}$.`,
        zh: `繼續相除得常數項 $${b}$（餘數為 $${R}$），故商式為 $${quotientLatex}$。`,
      },
    ],
  };
}

function tier5(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // HKDSE Paper 1 Complete Cubic Factorization: f(x) = (x - r1)(x - r2)(x - r3)
    const r1 = pick([-2, -1, 1, 2] as const, rng);
    const pool = [-4, -3, -2, -1, 1, 2, 3, 4].filter((v) => v !== r1);
    const r2 = pick(pool, rng);
    const r3 = pick(pool.filter((v) => v !== r2), rng);
    // Expand (x - r1)(x - r2)(x - r3)
    const c2 = -(r1 + r2 + r3);
    const c1 = r1 * r2 + r2 * r3 + r3 * r1;
    const c0 = -(r1 * r2 * r3);
    const poly = formatPoly([1, c2, c1, c0], 'x');

    const f1 = formatLinearFactor(1, -r1, 'x');
    const f2 = formatLinearFactor(1, -r2, 'x');
    const f3 = formatLinearFactor(1, -r3, 'x');
    const quadQuot = formatPoly([1, -(r2 + r3), r2 * r3], 'x');
    const correctLatex = `${f1}${f2}${f3}`;
    const correctPlain = `${f1}${f2}${f3}`.replace(/\s+/g, '');

    return {
      id: `ply-t5-cub-${r1}-${r2}-${r3}`,
      templateId: 'ply-t5-cubic-factor',
      seedKey: `ply-t5-cub:${[r1, r2, r3].sort((a, b) => a - b).join(':')}`,
      nodeId: 'polynomials',
      tier: 5,
      format,
      topicTag: { en: 'HKDSE Paper 1 · Cubic Factorization', zh: 'HKDSE 卷一・三次多項式完全分解' },
      prompt: {
        en: `Given that $${f1}$ is a factor of $f(x) = ${poly}$, **factorize $f(x)$ completely**.`,
        zh: `已知 $${f1}$ 是 $f(x) = ${poly}$ 的因式，**完全因式分解 $f(x)$**。`,
      },
      inputPlaceholder: { en: `e.g. ${correctPlain}`, zh: `例如 ${correctPlain}` },
      inputHint: {
        en: 'Factorize completely into 3 linear factors.',
        zh: '須完全分解為三個一次因式之積。',
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `${f1}(${quadQuot})`, mistakeCode: 'PLY-05' },
          { latex: `${f1}${formatLinearFactor(1, r2, 'x')}${formatLinearFactor(1, r3, 'x')}`, mistakeCode: 'PLY-01' },
          { latex: `${formatLinearFactor(1, r1, 'x')}${f2}${f3}`, mistakeCode: 'PLY-01' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'fully_factorized',
      expectedFactorCount: 3,
      variables: ['x'],
      wrongPatterns: [
        { expr: `${f1}${formatLinearFactor(1, r2, 'x')}${formatLinearFactor(1, r3, 'x')}`, mistakeCode: 'PLY-01' },
      ],
      defaultMistakeCode: 'PLY-05',
      conceptualNudge: {
        en: `Divide $f(x)$ by $${f1}$ to obtain a quadratic quotient—and don't stop there! Factorize the quadratic quotient into two linear factors.`,
        zh: `先用長除法把 $f(x)$ 除以 $${f1}$ 求出二次商式，再把該二次商式作十字相乘完全分解！`,
      },
      checkpointPrompt: {
        en: `Dividing by $${f1}$ gives $f(x) = ${f1}(${quadQuot})$. Now factorize $${quadQuot}$ completely.`,
        zh: `除以 $${f1}$ 後得 $f(x) = ${f1}(${quadQuot})$，再把 $${quadQuot}$ 分解成兩個一次括號。`,
      },
      workedSteps: [
        {
          en: `Divide $f(x)$ by $${f1}$: $f(x) = ${f1}(${quadQuot})$.`,
          zh: `利用長除法得 $f(x) = ${f1}(${quadQuot})$。`,
        },
        {
          en: `Factor the quadratic quotient: $${quadQuot} = ${f2}${f3}$.`,
          zh: `再分解二次商式：$${quadQuot} = ${f2}${f3}$。`,
        },
        {
          en: `Complete factorization: $f(x) = ${correctLatex}$.`,
          zh: `完全因式分解結果：$${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: HKDSE Dual Condition Factor + Remainder -> Find unknown p
  // f(x) = x^3 + p x^2 + q x + c divisible by (x - 1) and remainder R when divided by (x + 1)
  const p = pick([-5, -4, -3, -2, 2, 3, 4, 5] as const, rng);
  const q = pick([-4, -3, -2, 2, 3, 4] as const, rng);
  const c = -(1 + p + q); // guarantees f(1) = 0
  const R = -1 + p - q + c; // = 2p + 2c (always even integer)
  const cPart = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
  const fnLatex = `f(x) = x^3 + px^2 + qx${cPart}`;

  return {
    id: `ply-t5-sys-${p}-${q}`,
    templateId: 'ply-t5-dual-remainder',
    seedKey: `ply-t5-sys:${p}:${q}`,
    nodeId: 'polynomials',
    tier: 5,
    format,
    topicTag: { en: 'HKDSE Paper 1 · Factor & Remainder System', zh: 'HKDSE 卷一・雙餘式聯立求解' },
    prompt: {
      en: `Let $${fnLatex}$. Given that $f(x)$ is divisible by $(x - 1)$, and leaves a remainder of $${R}$ when divided by $(x + 1)$, find the value of $p$.`,
      zh: `設 $${fnLatex}$。已知 $f(x)$ 可被 $(x - 1)$ 整除，且除以 $(x + 1)$ 時餘數為 $${R}$，求 $p$ 的值。`,
    },
    inputPlaceholder: { en: `e.g. ${p}`, zh: `例如 ${p}` },
    options: buildMcOptions(
      `${p}`,
      [
        { latex: `${q !== p ? q : p + 2}`, mistakeCode: 'PLY-04' },
        { latex: `${-p}`, mistakeCode: 'PLY-01' },
        { latex: `${p + 2}`, mistakeCode: 'PLY-01' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${p}`,
    canonicalLatex: `${p}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [
      { expr: `${-p}`, mistakeCode: 'PLY-01' },
      { expr: `${q}`, mistakeCode: 'PLY-04' },
    ],
    defaultMistakeCode: 'PLY-01',
    conceptualNudge: {
      en: 'Write two equations using $f(1) = 0$ and $f(-1) = R$. Notice how adding the two equations cancels $q$ immediately!',
      zh: '同時寫出 $f(1) = 0$ 與 $f(-1) = R$ 兩條方程，將兩式相加即可立即消去 $q$ 並求出 $p$！',
    },
    checkpointPrompt: {
      en: `$f(1) = 1 + p + q ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = 0$ and $f(-1) = -1 + p - q ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = ${R}$. Add both equations to get $2p ${2 * c >= 0 ? `+ ${2 * c}` : `- ${Math.abs(2 * c)}`} = ${R}$.`,
      zh: `兩式相加得 $2p ${2 * c >= 0 ? `+ ${2 * c}` : `- ${Math.abs(2 * c)}`} = ${R}$，由此直接解出 $p$！`,
    },
    workedSteps: [
      {
        en: `From Factor Theorem: $f(1) = 0 \\Rightarrow 1 + p + q ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = 0$.`,
        zh: `由因式定理：$f(1) = 0 \\Rightarrow 1 + p + q ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = 0$。`,
      },
      {
        en: `From Remainder Theorem: $f(-1) = ${R} \\Rightarrow -1 + p - q ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = ${R}$.`,
        zh: `由餘式定理：$f(-1) = ${R} \\Rightarrow -1 + p - q ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = ${R}$。`,
      },
      {
        en: `Add the two equations: $2p + ${2 * c} = ${R} \\Rightarrow 2p = ${2 * p} \\Rightarrow p = ${p}$.`,
        zh: `兩式相加消去 $q$，得 $2p = ${2 * p} \\Rightarrow p = ${p}$。`,
      },
    ],
  };
}

export function generatePolynomialsQuestion(
  tier: Tier,
  format: QuestionFormat,
  rng: Rng = Math.random
): QuestionSpec {
  switch (tier) {
    case 1:
      return tier1(format, rng);
    case 2:
      return tier2(format, rng);
    case 3:
      return tier3(format, rng);
    case 4:
      return tier4(format, rng);
    case 5:
      return tier5(format, rng);
  }
}
