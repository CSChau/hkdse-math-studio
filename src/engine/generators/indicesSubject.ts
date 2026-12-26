import type { QuestionFormat, QuestionSpec, Tier } from '../../types';
import {
  buildMcOptions,
  pick,
  randInt,
  type Rng,
} from '../mathUtils';

function tier1(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 2, rng);

  if (variant === 0) {
    // Power of a power: (x^a)^b = x^(ab)
    const v = pick(['x', 'a', 'm', 'y'] as const, rng);
    const p = randInt(2, 5, rng);
    const q = p === 2 ? randInt(3, 5, rng) : randInt(2, 4, rng);
    const prod = p * q;
    const sum = p + q;
    const correctLatex = `${v}^{${prod}}`;

    return {
      id: `ind-t1-pow-${v}-${p}-${q}`,
      templateId: 'ind-t1-power-of-power',
      seedKey: `ind-t1-pow:${v}:${p}:${q}`,
      nodeId: 'indices_subject',
      tier: 1,
      format,
      topicTag: { en: 'Laws of Indices', zh: '指數定律' },
      prompt: {
        en: `Simplify $(${v}^{${p}})^{${q}}$ and express your answer with positive indices.`,
        zh: `化簡 $(${v}^{${p}})^{${q}}$，並以正指數表示答案。`,
      },
      inputPlaceholder: { en: `e.g. ${v}^${prod}`, zh: `例如 ${v}^${prod}` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `${v}^{${sum}}`, mistakeCode: 'IND-01' },
          { latex: `${q}${v}^{${p}}`, mistakeCode: 'IND-03' },
          { latex: `\\frac{1}{${v}^{${prod}}}`, mistakeCode: 'IND-02' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: `${v}^${prod}`,
      canonicalLatex: correctLatex,
      requiredForm: 'positive_indices',
      variables: [v],
      wrongPatterns: [
        { expr: `${v}^${sum}`, mistakeCode: 'IND-01' },
        { expr: `${q}*${v}^${p}`, mistakeCode: 'IND-03' },
      ],
      defaultMistakeCode: 'IND-01',
      conceptualNudge: {
        en: 'When raising a power to another power, recall the rule $(a^m)^n$. Should the exponents be added or multiplied?',
        zh: '計算「冪的次方」$(a^m)^n$ 時，兩個指數應該相加還是相乘？',
      },
      checkpointPrompt: {
        en: `Check: $(${v}^{${p}})^{${q}}$ means multiplying $${v}^{${p}}$ by itself $${q}$ times. What is $${p} \\times ${q}$?`,
        zh: `核對：$(${v}^{${p}})^{${q}}$ 代表把 $${v}^{${p}}$ 連乘 $${q}$ 次，因此指數是 $${p} \\times ${q}$。`,
      },
      workedSteps: [
        {
          en: `Apply the power-of-a-power law $(a^m)^n = a^{m \\times n}$.`,
          zh: `套用指數定律 $(a^m)^n = a^{m \\times n}$。`,
        },
        {
          en: `$(${v}^{${p}})^{${q}} = ${v}^{${p} \\times ${q}} = ${v}^{${prod}}$.`,
          zh: `$(${v}^{${p}})^{${q}} = ${v}^{${p} \\times ${q}} = ${v}^{${prod}}$。`,
        },
      ],
    };
  }

  if (variant === 1) {
    // Product law: x^a * x^b = x^(a+b)
    const v = pick(['x', 'p', 'n', 'b'] as const, rng);
    const a = randInt(2, 6, rng);
    const b = randInt(2, 6, rng);
    const sum = a + b;
    const prod = a * b;
    const correctLatex = `${v}^{${sum}}`;

    return {
      id: `ind-t1-mul-${v}-${a}-${b}`,
      templateId: 'ind-t1-product-law',
      seedKey: `ind-t1-mul:${v}:${a}:${b}`,
      nodeId: 'indices_subject',
      tier: 1,
      format,
      topicTag: { en: 'Laws of Indices', zh: '指數定律' },
      prompt: {
        en: `Simplify $${v}^{${a}} \\cdot ${v}^{${b}}$ and express your answer with positive indices.`,
        zh: `化簡 $${v}^{${a}} \\cdot ${v}^{${b}}$，並以正指數表示答案。`,
      },
      inputPlaceholder: { en: `e.g. ${v}^${sum}`, zh: `例如 ${v}^${sum}` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `${v}^{${prod}}`, mistakeCode: 'IND-01' },
          { latex: `2${v}^{${sum}}`, mistakeCode: 'IND-03' },
          { latex: `${v}^{${Math.abs(a - b) + 1}}`, mistakeCode: 'IND-01' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: `${v}^${sum}`,
      canonicalLatex: correctLatex,
      requiredForm: 'positive_indices',
      variables: [v],
      wrongPatterns: [{ expr: `${v}^${prod}`, mistakeCode: 'IND-01' }],
      defaultMistakeCode: 'IND-01',
      conceptualNudge: {
        en: 'For the same base multiplied together ($a^m \\cdot a^n$), combine the exponents by addition, not multiplication.',
        zh: '同底數相乘（$a^m \\cdot a^n$）時，底數不變，指數應相加而非相乘。',
      },
      checkpointPrompt: {
        en: `Keep the base $${v}$ unchanged and add the exponents: $${a} + ${b} = ?$`,
        zh: `保留底數 $${v}$ 不變，將指數相加：$${a} + ${b} = ?$`,
      },
      workedSteps: [
        {
          en: 'Apply the product law $a^m \\cdot a^n = a^{m+n}$.',
          zh: '套用乘法律 $a^m \\cdot a^n = a^{m+n}$。',
        },
        {
          en: `$${v}^{${a}} \\cdot ${v}^{${b}} = ${v}^{${a}+${b}} = ${v}^{${sum}}$.`,
          zh: `$${v}^{${a}} \\cdot ${v}^{${b}} = ${v}^{${a}+${b}} = ${v}^{${sum}}$。`,
        },
      ],
    };
  }

  // Variant 2: 1-step change of subject y = x + k or y = x - k
  const k = randInt(3, 12, rng);
  const isPlus = randInt(0, 1, rng) === 0;
  const origEq = isPlus ? `y = x + ${k}` : `y = x - ${k}`;
  const correctPlain = isPlus ? `x = y - ${k}` : `x = y + ${k}`;
  const wrongSignPlain = isPlus ? `y + ${k}` : `y - ${k}`;
  const correctLatex = isPlus ? `x = y - ${k}` : `x = y + ${k}`;

  return {
    id: `ind-t1-sub-${isPlus ? 'p' : 'm'}-${k}`,
    templateId: 'ind-t1-one-step-subject',
    seedKey: `ind-t1-sub:${isPlus}:${k}`,
    nodeId: 'indices_subject',
    tier: 1,
    format,
    topicTag: { en: 'Change of Subject', zh: '主項變換' },
    prompt: {
      en: `Make $x$ the subject of the formula $${origEq}$.`,
      zh: `令 $x$ 成為公式 $${origEq}$ 的主項。`,
    },
    inputPlaceholder: { en: 'e.g. x = y - 5', zh: '例如 x = y - 5' },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x = ${wrongSignPlain}`, mistakeCode: 'IND-04' },
        { latex: `x = ${k} - y`, mistakeCode: 'IND-04' },
        { latex: `x = \\frac{y}{${k}}`, mistakeCode: 'IND-05' },
      ],
      rng
    ),
    answerType: 'equation_subject',
    canonicalAnswer: correctPlain,
    canonicalLatex: correctLatex,
    requiredForm: 'subject_isolated',
    subjectVariable: 'x',
    variables: ['x', 'y'],
    wrongPatterns: [{ expr: wrongSignPlain, mistakeCode: 'IND-04' }],
    defaultMistakeCode: 'IND-04',
    conceptualNudge: {
      en: `To isolate $x$, undo the ${isPlus ? `+$${k}$` : `-$${k}$`} on the right-hand side by applying the inverse operation to both sides.`,
      zh: `要令 $x$ 單獨留在一邊，對等式兩邊同時進行「${isPlus ? `減 $${k}$` : `加 $${k}$`}」的逆運算。`,
    },
    checkpointPrompt: {
      en: `When moving $${isPlus ? `+${k}` : `-${k}`}$ across the "$=$" sign, remember to flip its sign.`,
      zh: `把 $${isPlus ? `+${k}` : `-${k}`}$ 移過等號時，緊記改變其正負號。`,
    },
    workedSteps: [
      {
        en: `Start with $${origEq}$.`,
        zh: `從原式 $${origEq}$ 開始。`,
      },
      {
        en: `${isPlus ? `Subtract $${k}$ from` : `Add $${k}$ to`} both sides: $${correctLatex}$.`,
        zh: `兩邊同時${isPlus ? `減去 $${k}$` : `加上 $${k}$`}，得 $${correctLatex}$。`,
      },
    ],
  };
}

function tier2(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // (k x^a)^b = k^b x^(ab)
    const k = pick([2, 3, 4] as const, rng);
    const a = randInt(2, 4, rng);
    const b = k === 4 ? 2 : pick([2, 3] as const, rng);
    const coeffPow = Math.pow(k, b);
    const expProd = a * b;
    const correctLatex = `${coeffPow}x^{${expProd}}`;

    return {
      id: `ind-t2-coeff-${k}-${a}-${b}`,
      templateId: 'ind-t2-coeff-power',
      seedKey: `ind-t2-coeff:${k}:${a}:${b}`,
      nodeId: 'indices_subject',
      tier: 2,
      format,
      topicTag: { en: 'Laws of Indices', zh: '指數定律' },
      prompt: {
        en: `Simplify $(${k}x^{${a}})^{${b}}$ and express your answer with positive indices.`,
        zh: `化簡 $(${k}x^{${a}})^{${b}}$，並以正指數表示答案。`,
      },
      inputPlaceholder: { en: 'e.g. 9x^6', zh: '例如 9x^6' },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `${k}x^{${expProd}}`, mistakeCode: 'IND-03' },
          { latex: `${coeffPow}x^{${a + b}}`, mistakeCode: 'IND-01' },
          { latex: `${k * b}x^{${expProd}}`, mistakeCode: 'IND-03' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: `${coeffPow}x^${expProd}`,
      canonicalLatex: correctLatex,
      requiredForm: 'positive_indices',
      variables: ['x'],
      wrongPatterns: [
        { expr: `${k}*x^${expProd}`, mistakeCode: 'IND-03' },
        { expr: `${k * b}*x^${expProd}`, mistakeCode: 'IND-03' },
        { expr: `${coeffPow}*x^${a + b}`, mistakeCode: 'IND-01' },
      ],
      defaultMistakeCode: 'IND-03',
      conceptualNudge: {
        en: 'Apply $(ab)^n = a^n b^n$: EVERY factor inside the bracket—including the number—is raised to the outer power.',
        zh: '運用 $(ab)^n = a^n b^n$：括號內每一個因式（包括數字係數）都要取括號外的次方！',
      },
      checkpointPrompt: {
        en: `Compute $${k}^{${b}}$ (not $${k} \\times ${b}$) for the coefficient, and $(x^{${a}})^{${b}} = x^{${a} \\times ${b}}$ for the variable.`,
        zh: `係數部分應算 $${k}^{${b}}$（切勿算成 $${k} \\times ${b}$），變數部分為 $(x^{${a}})^{${b}} = x^{${a} \\times ${b}}$。`,
      },
      workedSteps: [
        {
          en: `Split the bracket: $(${k}x^{${a}})^{${b}} = ${k}^{${b}} \\cdot (x^{${a}})^{${b}}$.`,
          zh: `拆開括號：$(${k}x^{${a}})^{${b}} = ${k}^{${b}} \\cdot (x^{${a}})^{${b}}$。`,
        },
        {
          en: `Evaluate $${k}^{${b}} = ${coeffPow}$ and $(x^{${a}})^{${b}} = x^{${expProd}}$.`,
          zh: `計出 $${k}^{${b}} = ${coeffPow}$ 及 $(x^{${a}})^{${b}} = x^{${expProd}}$。`,
        },
        {
          en: `Final simplified answer: $${correctLatex}$.`,
          zh: `最終答案：$${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: 2-step linear change of subject: y = a x + b (or a x - b)
  const a = randInt(2, 6, rng);
  const b = randInt(2, 11, rng);
  const isPlus = randInt(0, 1, rng) === 0;
  const origEq = isPlus ? `y = ${a}x + ${b}` : `y = ${a}x - ${b}`;
  const numExpr = isPlus ? `y - ${b}` : `y + ${b}`;
  const wrongNum = isPlus ? `y + ${b}` : `y - ${b}`;
  const correctPlain = `x = (${numExpr})/${a}`;
  const correctLatex = `x = \\frac{${numExpr}}{${a}}`;

  return {
    id: `ind-t2-lin-${a}-${b}-${isPlus ? 'p' : 'm'}`,
    templateId: 'ind-t2-linear-subject',
    seedKey: `ind-t2-lin:${a}:${b}:${isPlus}`,
    nodeId: 'indices_subject',
    tier: 2,
    format,
    topicTag: { en: 'Change of Subject', zh: '主項變換' },
    prompt: {
      en: `Make $x$ the subject of the formula $${origEq}$.`,
      zh: `令 $x$ 成為公式 $${origEq}$ 的主項。`,
    },
    inputPlaceholder: { en: 'e.g. x = (y - 3)/2', zh: '例如 x = (y - 3)/2' },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x = \\frac{${wrongNum}}{${a}}`, mistakeCode: 'IND-04' },
        { latex: `x = \\frac{y}{${a}} ${isPlus ? '-' : '+'} ${b}`, mistakeCode: 'IND-04' },
        { latex: `x = ${a}(${numExpr})`, mistakeCode: 'IND-05' },
      ],
      rng
    ),
    answerType: 'equation_subject',
    canonicalAnswer: correctPlain,
    canonicalLatex: correctLatex,
    requiredForm: 'subject_isolated',
    subjectVariable: 'x',
    variables: ['x', 'y'],
    wrongPatterns: [
      { expr: `(${wrongNum})/${a}`, mistakeCode: 'IND-04' },
      { expr: `y/${a} ${isPlus ? '-' : '+'} ${b}`, mistakeCode: 'IND-04' },
    ],
    defaultMistakeCode: 'IND-04',
    conceptualNudge: {
      en: `First isolate the term $${a}x$ by moving the constant $${b}$, then divide the entire other side by $${a}$.`,
      zh: `先移走常數項 $${b}$ 以孤立 $${a}x$，再將等號另一邊整體除以 $${a}$。`,
    },
    checkpointPrompt: {
      en: `After moving $${b}$, you get $${a}x = ${numExpr}$. Remember to divide BOTH $y$ and $${b}$ by $${a}$.`,
      zh: `移項後得 $${a}x = ${numExpr}$。除以 $${a}$ 時記得把整組 $${numExpr}$ 一起放在分子。`,
    },
    workedSteps: [
      {
        en: `Transpose the constant term: $${a}x = ${numExpr}$.`,
        zh: `將常數項移項：$${a}x = ${numExpr}$。`,
      },
      {
        en: `Divide both sides by $${a}$: $${correctLatex}$.`,
        zh: `兩邊同除以 $${a}$，得 $${correctLatex}$。`,
      },
    ],
  };
}

function tier3(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Simplify x^a y^(-b) / (x^(-c) y^d) with positive indices
    const a = randInt(2, 5, rng);
    const b = randInt(2, 5, rng);
    const c = randInt(1, 4, rng);
    const d = randInt(2, 5, rng);
    const xPow = a + c;
    const yPow = b + d;
    const correctLatex = `\\frac{x^{${xPow}}}{y^{${yPow}}}`;
    const correctPlain = `x^${xPow}/y^${yPow}`;

    return {
      id: `ind-t3-neg-${a}-${b}-${c}-${d}`,
      templateId: 'ind-t3-negative-fraction',
      seedKey: `ind-t3-neg:${a}:${b}:${c}:${d}`,
      nodeId: 'indices_subject',
      tier: 3,
      format,
      topicTag: { en: 'Negative Indices', zh: '負指數化簡' },
      prompt: {
        en: `Simplify $\\dfrac{x^{${a}} y^{-${b}}}{x^{-${c}} y^{${d}}}$ and express your answer with **positive indices**.`,
        zh: `化簡 $\\dfrac{x^{${a}} y^{-${b}}}{x^{-${c}} y^{${d}}}$，並以**正指數**表示答案。`,
      },
      inputPlaceholder: { en: 'e.g. x^5/y^6', zh: '例如 x^5/y^6' },
      inputHint: {
        en: 'Use positive indices only (no negative exponents in your final answer).',
        zh: '最終答案只能使用正指數（切勿保留負指數）。',
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `\\frac{x^{${Math.max(1, a - c)}}}{y^{${yPow}}}`, mistakeCode: 'IND-02' },
          { latex: `x^{${xPow}} y^{${yPow}}`, mistakeCode: 'IND-02' },
          { latex: `\\frac{x^{${a * c}}}{y^{${b * d}}}`, mistakeCode: 'IND-01' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'positive_indices',
      variables: ['x', 'y'],
      wrongPatterns: [
        { expr: `x^${a - c}/y^${yPow}`, mistakeCode: 'IND-02' },
        { expr: `x^${xPow}*y^${yPow}`, mistakeCode: 'IND-02' },
      ],
      defaultMistakeCode: 'IND-02',
      conceptualNudge: {
        en: 'Apply the quotient law $\\frac{a^m}{a^n} = a^{m-n}$ carefully with negative signs, then convert any negative index using $a^{-k} = \\frac{1}{a^k}$.',
        zh: '運用商定律 $\\frac{a^m}{a^n} = a^{m-n}$ 時注意負負得正，最後把負指數移至分母轉成正指數。',
      },
      checkpointPrompt: {
        en: `Check both exponents: for $x$, $${a} - (-${c}) = ${a} + ${c}$; for $y$, $-${b} - ${d} = -${yPow}$. Where does $y^{-${yPow}}$ move?`,
        zh: `分別檢查指數：$x$ 的指數是 $${a} - (-${c}) = ${a} + ${c}$；$y$ 的指數是 $-${b} - ${d} = -${yPow}$。$y^{-${yPow}}$ 應移到分子還是分母？`,
      },
      workedSteps: [
        {
          en: `Subtract denominator exponents from numerator exponents: $x^{${a} - (-${c})} y^{-${b} - ${d}} = x^{${xPow}} y^{-${yPow}}$.`,
          zh: `同底相除指數相減：$x^{${a} - (-${c})} y^{-${b} - ${d}} = x^{${xPow}} y^{-${yPow}}$。`,
        },
        {
          en: `Convert $y^{-${yPow}} = \\frac{1}{y^{${yPow}}}$ to obtain $${correctLatex}$.`,
          zh: `利用 $a^{-n} = \\frac{1}{a^n}$ 化為正指數：$${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Fractional formula change of subject: y = (p x - q) / r
  const p = randInt(2, 5, rng);
  const q = randInt(2, 9, rng);
  const r = randInt(2, 6, rng);
  const origEq = `y = \\frac{${p}x - ${q}}{${r}}`;
  const correctPlain = `x = (${r}y + ${q})/${p}`;
  const correctLatex = `x = \\frac{${r}y + ${q}}{${p}}`;

  return {
    id: `ind-t3-frac-${p}-${q}-${r}`,
    templateId: 'ind-t3-fraction-subject',
    seedKey: `ind-t3-frac:${p}:${q}:${r}`,
    nodeId: 'indices_subject',
    tier: 3,
    format,
    topicTag: { en: 'Change of Subject', zh: '主項變換' },
    prompt: {
      en: `Make $x$ the subject of the formula $${origEq}$.`,
      zh: `令 $x$ 成為公式 $${origEq}$ 的主項。`,
    },
    inputPlaceholder: { en: `e.g. x = (${r}y + ${q})/${p}`, zh: `例如 x = (${r}y + ${q})/${p}` },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x = \\frac{${r}y - ${q}}{${p}}`, mistakeCode: 'IND-04' },
        { latex: `x = \\frac{y + ${q}}{${p * r}}`, mistakeCode: 'IND-05' },
        { latex: `x = \\frac{${r}(y + ${q})}{${p}}`, mistakeCode: 'IND-04' },
      ],
      rng
    ),
    answerType: 'equation_subject',
    canonicalAnswer: correctPlain,
    canonicalLatex: correctLatex,
    requiredForm: 'subject_isolated',
    subjectVariable: 'x',
    variables: ['x', 'y'],
    wrongPatterns: [
      { expr: `(${r}y - ${q})/${p}`, mistakeCode: 'IND-04' },
      { expr: `${r}*(y + ${q})/${p}`, mistakeCode: 'IND-04' },
    ],
    defaultMistakeCode: 'IND-04',
    conceptualNudge: {
      en: `Clear the denominator $${r}$ first by multiplying both sides by $${r}$, before moving $-${q}$.`,
      zh: `先兩邊同乘分母 $${r}$ 以去分母，再把 $-${q}$ 移項。`,
    },
    checkpointPrompt: {
      en: `After clearing the denominator, you have $${r}y = ${p}x - ${q}$. Check the sign when moving $-${q}$ to the left.`,
      zh: `去分母後得 $${r}y = ${p}x - ${q}$。把 $-${q}$ 移到左方時符號應變為正號！`,
    },
    workedSteps: [
      {
        en: `Multiply both sides by $${r}$: $${r}y = ${p}x - ${q}$.`,
        zh: `兩邊同乘 $${r}$ 去分母：$${r}y = ${p}x - ${q}$。`,
      },
      {
        en: `Add $${q}$ to both sides: $${p}x = ${r}y + ${q}$.`,
        zh: `移項得 $${p}x = ${r}y + ${q}$。`,
      },
      {
        en: `Divide by $${p}$: $${correctLatex}$.`,
        zh: `兩邊同除以 $${p}$，得 $${correctLatex}$。`,
      },
    ],
  };
}

function tier4(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // HKDSE Q1 style: (m^a n^(-b))^c / (m^(-d) n^e)
    const a = randInt(2, 4, rng);
    const b = randInt(1, 3, rng);
    const c = pick([2, 3] as const, rng);
    const d = randInt(1, 4, rng);
    const e = randInt(2, 5, rng);
    const mPow = a * c + d;
    const nPow = b * c + e;
    const correctLatex = `\\frac{m^{${mPow}}}{n^{${nPow}}}`;
    const correctPlain = `m^${mPow}/n^${nPow}`;

    return {
      id: `ind-t4-hkdse-${a}-${b}-${c}-${d}-${e}`,
      templateId: 'ind-t4-bracket-fraction',
      seedKey: `ind-t4-hkdse:${a}:${b}:${c}:${d}:${e}`,
      nodeId: 'indices_subject',
      tier: 4,
      format,
      topicTag: { en: 'HKDSE Indices Simplification', zh: 'HKDSE 指數化簡' },
      prompt: {
        en: `Simplify $\\dfrac{(m^{${a}} n^{-${b}})^{${c}}}{m^{-${d}} n^{${e}}}$ and express your answer with **positive indices**.`,
        zh: `化簡 $\\dfrac{(m^{${a}} n^{-${b}})^{${c}}}{m^{-${d}} n^{${e}}}$，並以**正指數**表示答案。`,
      },
      inputPlaceholder: { en: 'e.g. m^8/n^7', zh: '例如 m^8/n^7' },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `\\frac{m^{${a + c + d}}}{n^{${b + c + e}}}`, mistakeCode: 'IND-01' },
          { latex: `\\frac{m^{${a * c - d}}}{n^{${nPow}}}`, mistakeCode: 'IND-02' },
          { latex: `\\frac{m^{${mPow}}}{n^{${Math.abs(b * c - e) || 1}}}`, mistakeCode: 'IND-02' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'positive_indices',
      variables: ['m', 'n'],
      wrongPatterns: [
        { expr: `m^${a + c + d}/n^${b + c + e}`, mistakeCode: 'IND-01' },
        { expr: `m^${a * c - d}/n^${nPow}`, mistakeCode: 'IND-02' },
      ],
      defaultMistakeCode: 'IND-02',
      conceptualNudge: {
        en: 'Expand the numerator bracket $(m^a n^{-b})^c = m^{ac} n^{-bc}$ first before combining numerator and denominator.',
        zh: '先展開分子的括號 $(m^a n^{-b})^c = m^{ac} n^{-bc}$，再合併上下同底數的指數。',
      },
      checkpointPrompt: {
        en: `Numerator becomes $m^{${a * c}} n^{-${b * c}}$. Now divide by $m^{-${d}} n^{${e}}$: watch the sign in $${a * c} - (-${d})$ and $-${b * c} - ${e}$.`,
        zh: `分子化為 $m^{${a * c}} n^{-${b * c}}$。再除以 $m^{-${d}} n^{${e}}$：核對 $${a * c} - (-${d})$ 與 $-${b * c} - ${e}$。`,
      },
      workedSteps: [
        {
          en: `Expand numerator: $(m^{${a}} n^{-${b}})^{${c}} = m^{${a * c}} n^{-${b * c}}$.`,
          zh: `展開分子括號：$(m^{${a}} n^{-${b}})^{${c}} = m^{${a * c}} n^{-${b * c}}$。`,
        },
        {
          en: `Combine powers: $m^{${a * c} - (-${d})} n^{-${b * c} - ${e}} = m^{${mPow}} n^{-${nPow}}$.`,
          zh: `合併同底數指數：$m^{${a * c} - (-${d})} n^{-${b * c} - ${e}} = m^{${mPow}} n^{-${nPow}}$。`,
        },
        {
          en: `Express with positive indices: $${correctLatex}$.`,
          zh: `以正指數表示：$${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Subject on both sides: a x + p = c x + q (with clean integer coefficients)
  const p = randInt(2, 7, rng);
  const q = randInt(2, 8, rng);
  const origEq = `ax + ${p}b = cx + ${q}`;
  const correctPlain = `x = (${q} - ${p}b)/(a - c)`;
  const correctLatex = `x = \\frac{${q} - ${p}b}{a - c}`;

  return {
    id: `ind-t4-both-${p}-${q}`,
    templateId: 'ind-t4-dual-side-subject',
    seedKey: `ind-t4-both:${p}:${q}`,
    nodeId: 'indices_subject',
    tier: 4,
    format,
    topicTag: { en: 'Factoring Out the Subject', zh: '同項歸邊與提取公因式' },
    prompt: {
      en: `Make $x$ the subject of the formula $${origEq}$.`,
      zh: `令 $x$ 成為公式 $${origEq}$ 的主項。`,
    },
    inputPlaceholder: { en: `e.g. x = (${q} - ${p}b)/(a - c)`, zh: `例如 x = (${q} - ${p}b)/(a - c)` },
    inputHint: {
      en: 'Isolate x completely on one side (x must not appear on the right-hand side).',
      zh: '須將 x 完全獨立於等號一邊，另一邊不能再出現 x。',
    },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x = \\frac{${q} + ${p}b}{a - c}`, mistakeCode: 'IND-04' },
        { latex: `x = \\frac{${q} - ${p}b}{a + c}`, mistakeCode: 'IND-04' },
        { latex: `x = \\frac{cx + ${q} - ${p}b}{a}`, mistakeCode: 'IND-05' },
      ],
      rng
    ),
    answerType: 'equation_subject',
    canonicalAnswer: correctPlain,
    canonicalLatex: correctLatex,
    requiredForm: 'subject_isolated',
    subjectVariable: 'x',
    variables: ['x', 'a', 'b', 'c'],
    wrongPatterns: [
      { expr: `(${q} + ${p}b)/(a - c)`, mistakeCode: 'IND-04' },
      { expr: `(${q} - ${p}b)/(a + c)`, mistakeCode: 'IND-04' },
    ],
    defaultMistakeCode: 'IND-05',
    conceptualNudge: {
      en: 'Notice $x$ appears on BOTH sides. Collect all $x$-terms on the left and all other terms on the right, then factor out $x$.',
      zh: '留意等式兩邊皆有 $x$！先把所有含 $x$ 的項移到左方，其餘項移到右方，再提取公因式 $x$。',
    },
    checkpointPrompt: {
      en: `Grouping terms gives $ax - cx = ${q} - ${p}b$. Factor out $x$ to get $x(a - c) = ${q} - ${p}b$, then divide.`,
      zh: `歸邊後得 $ax - cx = ${q} - ${p}b$。提取公因式得 $x(a - c) = ${q} - ${p}b$，最後除以 $(a - c)$。`,
    },
    workedSteps: [
      {
        en: `Collect $x$-terms on the left: $ax - cx = ${q} - ${p}b$.`,
        zh: `將含 $x$ 的項移至左方：$ax - cx = ${q} - ${p}b$。`,
      },
      {
        en: `Factor out $x$: $x(a - c) = ${q} - ${p}b$.`,
        zh: `提取公因式 $x$：$x(a - c) = ${q} - ${p}b$。`,
      },
      {
        en: `Divide both sides by $(a - c)$: $${correctLatex}$.`,
        zh: `兩邊同除以 $(a - c)$，得 $${correctLatex}$。`,
      },
    ],
  };
}

function tier5(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // HKDSE Paper 1 Q1 Exam Synthesis: x^p y^(-q) / (k x^(-r) y^s)^2
    const k = pick([2, 3, 4] as const, rng);
    const p = randInt(2, 5, rng);
    const q = randInt(1, 4, rng);
    const r = randInt(1, 3, rng);
    const s = randInt(1, 3, rng);
    const kSq = k * k;
    const xPow = p + 2 * r;
    const yPow = q + 2 * s;
    const yDenomFactor = s === 1 ? 'y' : `y^{${s}}`;
    const wrongXSub = Math.max(1, p - 2 * r);
    const wrongXTerm = wrongXSub === 1 ? 'x' : `x^{${wrongXSub}}`;
    const correctLatex = `\\frac{x^{${xPow}}}{${kSq}y^{${yPow}}}`;
    const correctPlain = `x^${xPow}/(${kSq}y^${yPow})`;

    return {
      id: `ind-t5-exam-${k}-${p}-${q}-${r}-${s}`,
      templateId: 'ind-t5-hkdse-q1',
      seedKey: `ind-t5-exam:${k}:${p}:${q}:${r}:${s}`,
      nodeId: 'indices_subject',
      tier: 5,
      format,
      topicTag: { en: 'HKDSE Paper 1 · Indices', zh: 'HKDSE 卷一・指數綜合' },
      prompt: {
        en: `Simplify $\\dfrac{x^{${p}} y^{-${q}}}{(${k}x^{-${r}} ${yDenomFactor})^{2}}$ and express your answer with **positive indices**.`,
        zh: `化簡 $\\dfrac{x^{${p}} y^{-${q}}}{(${k}x^{-${r}} ${yDenomFactor})^{2}}$，並以**正指數**表示答案。`,
      },
      inputPlaceholder: { en: `e.g. x^${xPow}/(${kSq}y^${yPow})`, zh: `例如 x^${xPow}/(${kSq}y^${yPow})` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `\\frac{x^{${xPow}}}{${k}y^{${yPow}}}`, mistakeCode: 'IND-03' },
          { latex: `\\frac{${wrongXTerm}}{${kSq}y^{${yPow}}}`, mistakeCode: 'IND-02' },
          { latex: `\\frac{x^{${p + r + 2}}}{${kSq}y^{${q + s + 2}}}`, mistakeCode: 'IND-01' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'positive_indices',
      variables: ['x', 'y'],
      wrongPatterns: [
        { expr: `x^${xPow}/(${k}y^${yPow})`, mistakeCode: 'IND-03' },
        { expr: `x^${p - 2 * r}/(${kSq}y^${yPow})`, mistakeCode: 'IND-02' },
      ],
      defaultMistakeCode: 'IND-03',
      conceptualNudge: {
        en: `Expand the denominator $(${k}x^{-${r}} ${yDenomFactor})^2$ completely—do not forget to square the coefficient $${k}$ as well!`,
        zh: `先將分母 $(${k}x^{-${r}} ${yDenomFactor})^2$ 完全展開，千萬不要忘記把數字係數 $${k}$ 一同平方！`,
      },
      checkpointPrompt: {
        en: `Denominator expands to $${kSq}x^{-${2 * r}} y^{${2 * s}}$. Now divide numerator by denominator and convert negative indices to positive.`,
        zh: `分母展開為 $${kSq}x^{-${2 * r}} y^{${2 * s}}$。再相除合併 $x, y$ 指數並化為正指數。`,
      },
      workedSteps: [
        {
          en: `Expand denominator: $(${k}x^{-${r}} ${yDenomFactor})^2 = ${k}^2 x^{-${2 * r}} y^{${2 * s}} = ${kSq}x^{-${2 * r}} y^{${2 * s}}$.`,
          zh: `展開分母括號：$(${k}x^{-${r}} ${yDenomFactor})^2 = ${kSq}x^{-${2 * r}} y^{${2 * s}}$。`,
        },
        {
          en: `Divide like bases: $\\frac{1}{${kSq}} x^{${p} - (-${2 * r})} y^{-${q} - ${2 * s}} = \\frac{1}{${kSq}} x^{${xPow}} y^{-${yPow}}$.`,
          zh: `同底相除：$\\frac{1}{${kSq}} x^{${p} - (-${2 * r})} y^{-${q} - ${2 * s}} = \\frac{1}{${kSq}} x^{${xPow}} y^{-${yPow}}$。`,
        },
        {
          en: `Convert to positive indices: $${correctLatex}$.`,
          zh: `化為正指數得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: HKDSE Paper 1 Q2 Rational subject in numerator & denominator: (c x + a)/(x + b) = y
  const c = randInt(2, 6, rng);
  const k = randInt(2, 5, rng);
  const origEq = `\\frac{${c}x + a}{x + ${k}b} = y`;
  // cx + a = xy + kby => x(c - y) = kby - a => x = (kby - a)/(c - y)
  const correctPlain = `x = (${k}by - a)/(${c} - y)`;
  const correctLatex = `x = \\frac{${k}by - a}{${c} - y}`;

  return {
    id: `ind-t5-rat-${c}-${k}`,
    templateId: 'ind-t5-rational-subject',
    seedKey: `ind-t5-rat:${c}:${k}`,
    nodeId: 'indices_subject',
    tier: 5,
    format,
    topicTag: { en: 'HKDSE Paper 1 · Change of Subject', zh: 'HKDSE 卷一・分式主項變換' },
    prompt: {
      en: `Make $x$ the subject of the formula $${origEq}$.`,
      zh: `令 $x$ 成為公式 $${origEq}$ 的主項。`,
    },
    inputPlaceholder: {
      en: `e.g. x = (${k}by - a)/(${c} - y)`,
      zh: `例如 x = (${k}by - a)/(${c} - y)`,
    },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x = \\frac{${k}by + a}{${c} - y}`, mistakeCode: 'IND-04' },
        { latex: `x = \\frac{${k}by - a}{${c} + y}`, mistakeCode: 'IND-04' },
        { latex: `x = \\frac{y(x + ${k}b) - a}{${c}}`, mistakeCode: 'IND-05' },
      ],
      rng
    ),
    answerType: 'equation_subject',
    canonicalAnswer: correctPlain,
    canonicalLatex: correctLatex,
    requiredForm: 'subject_isolated',
    subjectVariable: 'x',
    variables: ['x', 'y', 'a', 'b'],
    wrongPatterns: [
      { expr: `(${k}by + a)/(${c} - y)`, mistakeCode: 'IND-04' },
      { expr: `(${k}by - a)/(${c} + y)`, mistakeCode: 'IND-04' },
    ],
    defaultMistakeCode: 'IND-05',
    conceptualNudge: {
      en: `Clear the denominator $(x + ${k}b)$ first, expand $y(x + ${k}b)$, then collect every term with $x$ on one side and factor out $x$.`,
      zh: `先兩邊同乘 $(x + ${k}b)$ 去分母並展開，然後把所有含 $x$ 的項歸邊並抽出公因式 $x$。`,
    },
    checkpointPrompt: {
      en: `Expanding gives $${c}x + a = xy + ${k}by$. Move $xy$ to the left and $a$ to the right, then factor out $x$.`,
      zh: `展開後得 $${c}x + a = xy + ${k}by$。把 $xy$ 移向左方、$a$ 移向右方，再抽公因式 $x$。`,
    },
    workedSteps: [
      {
        en: `Multiply both sides by $(x + ${k}b)$: $${c}x + a = y(x + ${k}b) = xy + ${k}by$.`,
        zh: `去分母並展開：$${c}x + a = xy + ${k}by$。`,
      },
      {
        en: `Group $x$-terms on the left: $${c}x - xy = ${k}by - a \\Rightarrow x(${c} - y) = ${k}by - a$.`,
        zh: `同項歸邊並抽公因式：$x(${c} - y) = ${k}by - a$。`,
      },
      {
        en: `Divide by $(${c} - y)$: $${correctLatex}$ (or equivalently $x = \\frac{a - ${k}by}{y - ${c}}$).`,
        zh: `兩邊同除以 $(${c} - y)$，得 $${correctLatex}$（亦等價於 $x = \\frac{a - ${k}by}{y - ${c}}$）。`,
      },
    ],
  };
}

export function generateIndicesSubjectQuestion(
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
