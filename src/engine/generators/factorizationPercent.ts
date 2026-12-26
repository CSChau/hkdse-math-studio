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
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Extract HCF common factor: k*a*x^2 + k*b*x = kx(ax + b)
    const k = randInt(2, 6, rng);
    const pairs: Array<[number, number]> = [
      [1, 2], [1, 3], [1, 4], [1, 5], [2, 3], [2, 5], [3, 4], [3, 5],
    ];
    const [a, b] = pick(pairs, rng);
    const isMinus = randInt(0, 1, rng) === 1;
    const bSigned = isMinus ? -b : b;
    const exprLatex = formatPoly([k * a, k * bSigned, 0], 'x');
    const innerLatex = formatLinearFactor(a, bSigned, 'x');
    const correctLatex = `${k}x${innerLatex}`;
    const correctPlain = `${k}x${innerLatex.replace(/\s+/g, '')}`;

    return {
      id: `fac-t1-hcf-${k}-${a}-${bSigned}`,
      templateId: 'fac-t1-common-factor',
      seedKey: `fac-t1-hcf:${k}:${a}:${bSigned}`,
      nodeId: 'factorization_percent',
      tier: 1,
      format,
      topicTag: { en: 'Common Factor', zh: '提取公因式' },
      prompt: {
        en: `Factorize $${exprLatex}$ completely.`,
        zh: `完全因式分解 $${exprLatex}$。`,
      },
      inputPlaceholder: { en: 'e.g. 3x(2x + 5)', zh: '例如 3x(2x + 5)' },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `x(${k * a}x ${bSigned > 0 ? '+' : '-'} ${k * b})`, mistakeCode: 'FAC-01' },
          { latex: `${k}(${a === 1 ? '' : a}x^2 ${bSigned > 0 ? '+' : '-'} ${b}x)`, mistakeCode: 'FAC-01' },
          { latex: `${k}x${formatLinearFactor(a, -bSigned, 'x')}`, mistakeCode: 'FAC-02' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'fully_factorized',
      expectedFactorCount: 2,
      variables: ['x'],
      wrongPatterns: [{ expr: `${k}x${formatLinearFactor(a, -bSigned, 'x')}`, mistakeCode: 'FAC-02' }],
      defaultMistakeCode: 'FAC-01',
      conceptualNudge: {
        en: 'Find BOTH the highest common numerical factor and the highest common power of $x$ shared by both terms.',
        zh: '同時找出兩項之間的最大公因數（數字）及共同的 $x$ 最低次方。',
      },
      checkpointPrompt: {
        en: `The numeric HCF of $${k * a}$ and $${k * b}$ is $${k}$, and both terms contain $x$. Pull out $${k}x$ completely.`,
        zh: `$${k * a}$ 與 $${k * b}$ 的最大公因數是 $${k}$，而且兩項均含 $x$，因此應一次抽出 $${k}x$。`,
      },
      workedSteps: [
        {
          en: `Identify the HCF of $${k * a}x^2$ and $${Math.abs(k * bSigned)}x$, which is $${k}x$.`,
          zh: `找出兩項的最大公因式：$${k}x$。`,
        },
        {
          en: `Factor out $${k}x$: $${exprLatex} = ${correctLatex}$.`,
          zh: `抽出公因式 $${k}x$，得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Basic percentage increase / decrease
  const original = pick([80, 120, 150, 200, 240, 300, 400, 500] as const, rng);
  const rate = pick([10, 15, 20, 25, 30] as const, rng);
  const isIncrease = randInt(0, 1, rng) === 0;
  const result = isIncrease
    ? Math.round(original * (1 + rate / 100))
    : Math.round(original * (1 - rate / 100));
  const wrongOpposite = isIncrease
    ? Math.round(original * (1 - rate / 100))
    : Math.round(original * (1 + rate / 100));
  const delta = Math.round((original * rate) / 100);

  return {
    id: `fac-t1-pct-${original}-${rate}-${isIncrease ? 'inc' : 'dec'}`,
    templateId: 'fac-t1-basic-percent',
    seedKey: `fac-t1-pct:${original}:${rate}:${isIncrease}`,
    nodeId: 'factorization_percent',
    tier: 1,
    format,
    topicTag: { en: 'Percentage Change', zh: '百分變化' },
    prompt: {
      en: `The price of a textbook is HK\\$${original}. If its price ${isIncrease ? 'increases' : 'decreases'} by $${rate}\\%$, find the new price (in HK\\$).`,
      zh: `一本教科書原價為 HK\\$${original}。若其售價${isIncrease ? '上升' : '下降'}了 $${rate}\\%$，求新售價（單位：HK\\$）。`,
    },
    inputPlaceholder: { en: 'e.g. 240', zh: '例如 240' },
    options: buildMcOptions(
      `${result}`,
      [
        { latex: `${wrongOpposite}`, mistakeCode: 'FAC-04' },
        { latex: `${delta}`, mistakeCode: 'FAC-04' },
        { latex: `${original + (isIncrease ? rate : -rate)}`, mistakeCode: 'FAC-04' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${result}`,
    canonicalLatex: `${result}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [
      { expr: `${delta}`, mistakeCode: 'FAC-04' },
      { expr: `${wrongOpposite}`, mistakeCode: 'FAC-04' },
    ],
    defaultMistakeCode: 'FAC-04',
    conceptualNudge: {
      en: `Use $\\text{New Value} = \\text{Original} \\times (1 ${isIncrease ? '+' : '-'} r\\%)$.`,
      zh: `運用公式「新值 $=$ 原值 $\\times (1 ${isIncrease ? '+' : '-'} r\\%)$」。`,
    },
    checkpointPrompt: {
      en: `First find $${rate}\\%$ of $${original}$ (which is $${delta}$), then ${isIncrease ? 'add it to' : 'subtract it from'} $${original}$.`,
      zh: `先計算 $${original}$ 的 $${rate}\\%$（即 $${delta}$），再將其從原價 $${original}$ 中${isIncrease ? '加上' : '減去'}。`,
    },
    workedSteps: [
      {
        en: `Calculate multiplier: $1 ${isIncrease ? '+' : '-'} \\frac{${rate}}{100} = ${isIncrease ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)}$.`,
        zh: `計算新倍率：$1 ${isIncrease ? '+' : '-'} ${rate}\\% = ${isIncrease ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)}$。`,
      },
      {
        en: `New price $= ${original} \\times ${isIncrease ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)} = ${result}$.`,
        zh: `新售價 $= ${original} \\times ${isIncrease ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)} = ${result}$。`,
      },
    ],
  };
}

function tier2(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Monic quadratic cross-method: x^2 + (r1+r2)x + r1*r2
    const r1 = pick([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6] as const, rng);
    const r2 = pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5].filter((v) => v !== r1 && v !== -r1), rng);
    const b = r1 + r2;
    const c = r1 * r2;
    const polyLatex = formatPoly([1, b, c], 'x');
    const f1 = formatLinearFactor(1, r1, 'x');
    const f2 = formatLinearFactor(1, r2, 'x');
    const correctLatex = `${f1}${f2}`;
    const correctPlain = `${f1}${f2}`.replace(/\s+/g, '');

    return {
      id: `fac-t2-monic-${r1}-${r2}`,
      templateId: 'fac-t2-monic-quadratic',
      seedKey: `fac-t2-monic:${Math.min(r1, r2)}:${Math.max(r1, r2)}`,
      nodeId: 'factorization_percent',
      tier: 2,
      format,
      topicTag: { en: 'Cross-Method Factorization', zh: '十字相乘法' },
      prompt: {
        en: `Factorize $${polyLatex}$ completely.`,
        zh: `完全因式分解 $${polyLatex}$。`,
      },
      inputPlaceholder: { en: 'e.g. (x - 2)(x + 5)', zh: '例如 (x - 2)(x + 5)' },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `${formatLinearFactor(1, -r1, 'x')}${formatLinearFactor(1, -r2, 'x')}`, mistakeCode: 'FAC-02' },
          { latex: `${formatLinearFactor(1, r1, 'x')}${formatLinearFactor(1, -r2, 'x')}`, mistakeCode: 'FAC-02' },
          { latex: `x(x ${b >= 0 ? '+' : '-'} ${Math.abs(b)}) ${c >= 0 ? '+' : '-'} ${Math.abs(c)}`, mistakeCode: 'FAC-01' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'fully_factorized',
      expectedFactorCount: 2,
      variables: ['x'],
      wrongPatterns: [
        { expr: `${formatLinearFactor(1, -r1, 'x')}${formatLinearFactor(1, -r2, 'x')}`, mistakeCode: 'FAC-02' },
      ],
      defaultMistakeCode: 'FAC-02',
      conceptualNudge: {
        en: `Look for two integers whose **product** is $${c}$ and whose **sum** is $${b}$.`,
        zh: `尋找兩個整數，使它們的「積」等於 $${c}$，而「和」等於 $${b}$。`,
      },
      checkpointPrompt: {
        en: `Check the sign of $${c}$ and $${b}$: test expanding your two brackets to confirm the middle term equals $${b}x$.`,
        zh: `留意常數項 $${c}$ 與中項 $${b}$ 的正負號，把你選的兩個括號展開驗證中項是否等於 $${b}x$。`,
      },
      workedSteps: [
        {
          en: `Find two numbers multiplying to $${c}$ and adding to $${b}$: they are $${r1}$ and $${r2}$.`,
          zh: `積為 $${c}$ 且和為 $${b}$ 的兩個整數是 $${r1}$ 與 $${r2}$。`,
        },
        {
          en: `Write in factored form: $${polyLatex} = ${correctLatex}$.`,
          zh: `寫成因式積：$${polyLatex} = ${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Difference of two squares a^2 x^2 - b^2 y^2
  const pairs: Array<[number, number]> = [
    [1, 3], [1, 4], [1, 5], [1, 6], [2, 3], [2, 5], [3, 4], [3, 5], [4, 5],
  ];
  const [a, b] = pick(pairs, rng);
  const aSq = a * a;
  const bSq = b * b;
  const term1 = aSq === 1 ? 'x^2' : `${aSq}x^2`;
  const exprLatex = `${term1} - ${bSq}y^2`;
  const ax = a === 1 ? 'x' : `${a}x`;
  const correctLatex = `(${ax} - ${b}y)(${ax} + ${b}y)`;
  const correctPlain = `(${ax}-${b}y)(${ax}+${b}y)`;

  return {
    id: `fac-t2-dos-${a}-${b}`,
    templateId: 'fac-t2-diff-squares',
    seedKey: `fac-t2-dos:${a}:${b}`,
    nodeId: 'factorization_percent',
    tier: 2,
    format,
    topicTag: { en: 'Difference of Two Squares', zh: '平方差恆等式' },
    prompt: {
      en: `Factorize $${exprLatex}$ completely.`,
      zh: `完全因式分解 $${exprLatex}$。`,
    },
    inputPlaceholder: { en: `e.g. (${ax} - ${b}y)(${ax} + ${b}y)`, zh: `例如 (${ax} - ${b}y)(${ax} + ${b}y)` },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `(${ax} - ${b}y)^2`, mistakeCode: 'FAC-03' },
        { latex: `(${aSq === 1 ? 'x' : `${aSq}x`} - ${bSq}y)(${aSq === 1 ? 'x' : `${aSq}x`} + ${bSq}y)`, mistakeCode: 'FAC-03' },
        { latex: `(${ax} + ${b}y)^2`, mistakeCode: 'FAC-03' },
      ],
      rng
    ),
    answerType: 'expression',
    canonicalAnswer: correctPlain,
    canonicalLatex: correctLatex,
    requiredForm: 'fully_factorized',
    expectedFactorCount: 2,
    variables: ['x', 'y'],
    wrongPatterns: [
      { expr: `(${ax}-${b}y)^2`, mistakeCode: 'FAC-03' },
    ],
    defaultMistakeCode: 'FAC-03',
    conceptualNudge: {
      en: 'Recognize the identity $A^2 - B^2 = (A - B)(A + B)$. What are $A$ and $B$ here?',
      zh: '辨識平方差恆等式 $A^2 - B^2 = (A - B)(A + B)$：這裡的 $A$ 和 $B$ 分別是甚麼？',
    },
    checkpointPrompt: {
      en: `Take the square root of each term: $\\sqrt{${term1}} = ${ax}$ and $\\sqrt{${bSq}y^2} = ${b}y$.`,
      zh: `分別將兩項開方：$${term1} = (${ax})^2$，$${bSq}y^2 = (${b}y)^2$。`,
    },
    workedSteps: [
      {
        en: `Rewrite as a difference of squares: $(${ax})^2 - (${b}y)^2$.`,
        zh: `改寫為平方差形式：$(${ax})^2 - (${b}y)^2$。`,
      },
      {
        en: `Apply $A^2 - B^2 = (A - B)(A + B)$: $${correctLatex}$.`,
        zh: `套用公式得 $${correctLatex}$。`,
      },
    ],
  };
}

function tier3(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Common factor + Difference of squares: k x^2 - k a^2 = k(x - a)(x + a)
    // Great test case for Layer 2: k(x^2 - a^2) is algebraically equal but INCOMPLETE!
    const k = pick([2, 3, 5, 7] as const, rng);
    const a = randInt(2, 6, rng);
    const exprLatex = `${k}x^2 - ${k * a * a}`;
    const correctLatex = `${k}(x - ${a})(x + ${a})`;
    const correctPlain = `${k}(x-${a})(x+${a})`;

    return {
      id: `fac-t3-cfdos-${k}-${a}`,
      templateId: 'fac-t3-common-plus-squares',
      seedKey: `fac-t3-cfdos:${k}:${a}`,
      nodeId: 'factorization_percent',
      tier: 3,
      format,
      topicTag: { en: 'Multi-Step Factorization', zh: '多步完全因式分解' },
      prompt: {
        en: `Factorize $${exprLatex}$ **completely**.`,
        zh: `**完全**因式分解 $${exprLatex}$。`,
      },
      inputPlaceholder: { en: `e.g. ${k}(x - ${a})(x + ${a})`, zh: `例如 ${k}(x - ${a})(x + ${a})` },
      inputHint: {
        en: 'Extract the common factor first, then check if the bracket can be factorized further.',
        zh: '先抽公因數，再檢查括號內是否可以繼續分解。',
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `${k}(x^2 - ${a * a})`, mistakeCode: 'FAC-01' },
          { latex: `${k}(x - ${a})^2`, mistakeCode: 'FAC-03' },
          { latex: `(${k}x - ${k * a})(x + ${a})`, mistakeCode: 'FAC-01' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'fully_factorized',
      expectedFactorCount: 2,
      variables: ['x'],
      wrongPatterns: [
        { expr: `${k}(x-${a})^2`, mistakeCode: 'FAC-03' },
      ],
      defaultMistakeCode: 'FAC-01',
      conceptualNudge: {
        en: 'Always pull out the highest common factor first—then inspect the remaining quadratic bracket!',
        zh: '先抽出數字公因數，再仔細觀察剩下的二次括號是否符合平方差公式！',
      },
      checkpointPrompt: {
        en: `After pulling out $${k}$, you get $${k}(x^2 - ${a * a})$. Can $x^2 - ${a * a}$ be split further using $a^2 - b^2$?`,
        zh: `抽出 $${k}$ 後得 $${k}(x^2 - ${a * a})$。括號內的 $x^2 - ${a * a}$ 還能繼續用平方差分解嗎？`,
      },
      workedSteps: [
        {
          en: `Extract the common factor $${k}$: $${exprLatex} = ${k}(x^2 - ${a * a})$.`,
          zh: `先提取公因數 $${k}$：$${exprLatex} = ${k}(x^2 - ${a * a})$。`,
        },
        {
          en: `Factor $x^2 - ${a * a} = (x - ${a})(x + ${a})$ to get $${correctLatex}$.`,
          zh: `再用平方差分解 $x^2 - ${a * a}$，得完全分解結果 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Reverse percentage (Cost Price from Selling Price and Profit/Loss %)
  const cost = pick([160, 200, 240, 250, 300, 320, 400, 500, 600] as const, rng);
  const rate = pick([10, 20, 25, 30, 40] as const, rng);
  const isProfit = randInt(0, 1, rng) === 0;
  const selling = isProfit
    ? Math.round(cost * (1 + rate / 100))
    : Math.round(cost * (1 - rate / 100));
  const wrongReverse = isProfit
    ? Math.round(selling * (1 - rate / 100))
    : Math.round(selling * (1 + rate / 100));
  const wrongOpposite = isProfit
    ? Math.round(selling * (1 + rate / 100))
    : Math.round(selling * (1 - rate / 100));

  return {
    id: `fac-t3-rev-${cost}-${rate}-${isProfit ? 'p' : 'l'}`,
    templateId: 'fac-t3-reverse-percent',
    seedKey: `fac-t3-rev:${cost}:${rate}:${isProfit}`,
    nodeId: 'factorization_percent',
    tier: 3,
    format,
    topicTag: { en: 'Reverse Percentage (Cost Price)', zh: '逆向百分法（求成本）' },
    prompt: {
      en: `A shop sells a watch for HK\\$${selling} at a ${isProfit ? 'profit' : 'loss'} of $${rate}\\%$. Find the **cost price** of the watch (in HK\\$).`,
      zh: `一間商店以 HK\\$${selling} 售出一隻手錶，${isProfit ? '獲利' : '虧蝕'} $${rate}\\%$。求該手錶的**成本**（單位：HK\\$）。`,
    },
    inputPlaceholder: { en: 'e.g. 400', zh: '例如 400' },
    options: buildMcOptions(
      `${cost}`,
      [
        { latex: `${wrongReverse}`, mistakeCode: 'FAC-04' },
        { latex: `${wrongOpposite}`, mistakeCode: 'FAC-04' },
        { latex: `${selling + (isProfit ? -rate : rate)}`, mistakeCode: 'FAC-04' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${cost}`,
    canonicalLatex: `${cost}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [{ expr: `${wrongReverse}`, mistakeCode: 'FAC-04' }],
    defaultMistakeCode: 'FAC-04',
    conceptualNudge: {
      en: 'Profit/loss percentage is ALWAYS calculated on the Cost Price, not the Selling Price. Let $C$ be the cost price and write an equation first.',
      zh: '盈利或虧蝕百分率永遠以「成本」作基數（$100\\%$），並非以售價作基數！試設成本為 $C$ 並列出方程。',
    },
    checkpointPrompt: {
      en: `Set up $C(1 ${isProfit ? '+' : '-'} ${rate}\\%) = ${selling}$. Should you divide or multiply $${selling}$ by $${isProfit ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)}$?`,
      zh: `列式 $C(1 ${isProfit ? '+' : '-'} ${rate}\\%) = ${selling}$。因此應將 $${selling}$ 除以 $${isProfit ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)}$！`,
    },
    workedSteps: [
      {
        en: `Let the cost price be HK\\$$C$. Then $C(1 ${isProfit ? '+' : '-'} ${rate}\\%) = ${selling}$.`,
        zh: `設成本為 HK\\$$C$，則 $C(1 ${isProfit ? '+' : '-'} ${rate}\\%) = ${selling}$。`,
      },
      {
        en: `$C = \\dfrac{${selling}}{${isProfit ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)}} = ${cost}$.`,
        zh: `$C = \\dfrac{${selling}}{${isProfit ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)}} = ${cost}$。`,
      },
    ],
  };
}

function tier4(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // HKDSE Paper 1 Q3: x^2 - a^2 y^2 + k x - k a y = (x - ay)(x + ay + k)
    const a = randInt(2, 5, rng);
    const k = randInt(2, 7, rng);
    const exprLatex = `x^2 - ${a * a}y^2 + ${k}x - ${k * a}y`;
    const correctLatex = `(x - ${a}y)(x + ${a}y + ${k})`;
    const correctPlain = `(x-${a}y)(x+${a}y+${k})`;

    return {
      id: `fac-t4-grp-${a}-${k}`,
      templateId: 'fac-t4-grouping-identity',
      seedKey: `fac-t4-grp:${a}:${k}`,
      nodeId: 'factorization_percent',
      tier: 4,
      format,
      topicTag: { en: 'HKDSE Grouping & Identities', zh: 'HKDSE 併項與恆等式' },
      prompt: {
        en: `Factorize $${exprLatex}$ completely.`,
        zh: `完全因式分解 $${exprLatex}$。`,
      },
      inputPlaceholder: { en: `e.g. (x - ${a}y)(x + ${a}y + ${k})`, zh: `例如 (x - ${a}y)(x + ${a}y + ${k})` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `(x - ${a}y)(x + ${a}y - ${k})`, mistakeCode: 'FAC-03' },
          { latex: `(x + ${a}y)(x - ${a}y + ${k})`, mistakeCode: 'FAC-03' },
          { latex: `(x - ${a}y)(x + ${a}y) + ${k}(x - ${a}y)`, mistakeCode: 'FAC-01' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'fully_factorized',
      expectedFactorCount: 2,
      variables: ['x', 'y'],
      wrongPatterns: [
        { expr: `(x-${a}y)(x+${a}y-${k})`, mistakeCode: 'FAC-03' },
        { expr: `(x+${a}y)(x-${a}y+${k})`, mistakeCode: 'FAC-03' },
      ],
      defaultMistakeCode: 'FAC-03',
      conceptualNudge: {
        en: 'Split into two pairs: factor the first two terms as a difference of squares, and extract the common factor from the last two terms.',
        zh: '採用「二二併項」：前兩項用平方差分解，後兩項抽公因數，看看能否出現共同括號！',
      },
      checkpointPrompt: {
        en: `You get $(x - ${a}y)(x + ${a}y) + ${k}(x - ${a}y)$. Now pull out the common bracket $(x - ${a}y)$!`,
        zh: `併項後得 $(x - ${a}y)(x + ${a}y) + ${k}(x - ${a}y)$，再提取整個公因式 $(x - ${a}y)$。`,
      },
      workedSteps: [
        {
          en: `Group as $(x^2 - ${a * a}y^2) + (${k}x - ${k * a}y)$.`,
          zh: `先以併項法分組：$(x^2 - ${a * a}y^2) + (${k}x - ${k * a}y)$。`,
        },
        {
          en: `Factor each group: $(x - ${a}y)(x + ${a}y) + ${k}(x - ${a}y)$.`,
          zh: `分別因式分解：$(x - ${a}y)(x + ${a}y) + ${k}(x - ${a}y)$。`,
        },
        {
          en: `Extract common factor $(x - ${a}y)$: $${correctLatex}$.`,
          zh: `提取公因式 $(x - ${a}y)$，得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Discrete Compound Interest (2 years yearly compounding, exact integer result)
  const principal = pick([10000, 20000, 25000, 40000, 50000] as const, rng);
  const rate = pick([4, 5, 6, 8, 10] as const, rng);
  const amount = Math.round(principal * Math.pow(1 + rate / 100, 2));
  const interest = amount - principal;
  const simpleInterest = Math.round((principal * rate * 2) / 100);
  const oneYearInterest = Math.round((principal * rate) / 100);

  return {
    id: `fac-t4-ci-${principal}-${rate}`,
    templateId: 'fac-t4-compound-interest',
    seedKey: `fac-t4-ci:${principal}:${rate}`,
    nodeId: 'factorization_percent',
    tier: 4,
    format,
    topicTag: { en: 'Compound Interest', zh: '複利息計算' },
    prompt: {
      en: `A sum of HK\\$${principal.toLocaleString('en-US')} is deposited at an interest rate of $${rate}\\%$ per annum for $2$ years, **compounded yearly**. Find the **compound interest** earned (in HK\\$).`,
      zh: `將本金 HK\\$${principal.toLocaleString('en-US')} 存入銀行，年利率為 $${rate}\\%$，存款期為 $2$ 年，**每年計算複利息一次**。求所得的**複利息**（單位：HK\\$）。`,
    },
    inputPlaceholder: { en: `e.g. ${interest}`, zh: `例如 ${interest}` },
    options: buildMcOptions(
      `${interest}`,
      [
        { latex: `${simpleInterest}`, mistakeCode: 'FAC-05' },
        { latex: `${amount}`, mistakeCode: 'FAC-05' },
        { latex: `${oneYearInterest}`, mistakeCode: 'FAC-05' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${interest}`,
    canonicalLatex: `${interest}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [
      { expr: `${simpleInterest}`, mistakeCode: 'FAC-05' },
      { expr: `${amount}`, mistakeCode: 'FAC-05' },
    ],
    defaultMistakeCode: 'FAC-05',
    conceptualNudge: {
      en: 'Use the compound amount formula $A = P(1 + r\\%)^n$, and remember the question asks for **interest** ($A - P$), not total amount $A$!',
      zh: '先用複利息本利和公式 $A = P(1 + r\\%)^n$，再留意題目要求的是「複利息」（$A - P$），而非本利和 $A$！',
    },
    checkpointPrompt: {
      en: `Compute $A = ${principal}(1 + ${rate / 100})^2 = ${amount}$, then subtract the principal $${principal}$.`,
      zh: `先算本利和 $A = ${principal}(1 + ${rate / 100})^2 = ${amount}$，再減去原本金 $${principal}$。`,
    },
    workedSteps: [
      {
        en: `Amount $A = ${principal}(1 + ${rate}\\%)^2 = ${principal} \\times ${(1 + rate / 100).toFixed(2)}^2 = ${amount}$.`,
        zh: `本利和 $A = ${principal}(1 + ${rate}\\%)^2 = ${amount}$。`,
      },
      {
        en: `Compound interest $= A - P = ${amount} - ${principal} = ${interest}$.`,
        zh: `複利息 $= A - P = ${amount} - ${principal} = ${interest}$。`,
      },
    ],
  };
}

function tier5(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // HKDSE Paper 1 Q3: Perfect square minus square: m^2 - 2 a m n + a^2 n^2 - b^2
    const a = randInt(2, 4, rng);
    const b = randInt(2, 6, rng);
    const exprLatex = `m^2 - ${2 * a}mn + ${a * a}n^2 - ${b * b}`;
    const correctLatex = `(m - ${a}n - ${b})(m - ${a}n + ${b})`;
    const correctPlain = `(m-${a}n-${b})(m-${a}n+${b})`;

    return {
      id: `fac-t5-psq-${a}-${b}`,
      templateId: 'fac-t5-perfect-square-diff',
      seedKey: `fac-t5-psq:${a}:${b}`,
      nodeId: 'factorization_percent',
      tier: 5,
      format,
      topicTag: { en: 'HKDSE Paper 1 · Factorization', zh: 'HKDSE 卷一・三一併項因式分解' },
      prompt: {
        en: `Factorize $${exprLatex}$ completely.`,
        zh: `因式分解 $${exprLatex}$。`,
      },
      inputPlaceholder: {
        en: `e.g. (m - ${a}n - ${b})(m - ${a}n + ${b})`,
        zh: `例如 (m - ${a}n - ${b})(m - ${a}n + ${b})`,
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `(m - ${a}n)^2 - ${b * b}`, mistakeCode: 'FAC-01' },
          { latex: `(m + ${a}n - ${b})(m + ${a}n + ${b})`, mistakeCode: 'FAC-02' },
          { latex: `(m - ${a}n - ${b})^2`, mistakeCode: 'FAC-03' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'fully_factorized',
      expectedFactorCount: 2,
      variables: ['m', 'n'],
      wrongPatterns: [
        { expr: `(m+${a}n-${b})(m+${a}n+${b})`, mistakeCode: 'FAC-02' },
        { expr: `(m-${a}n-${b})^2`, mistakeCode: 'FAC-03' },
      ],
      defaultMistakeCode: 'FAC-03',
      conceptualNudge: {
        en: 'Use a 3+1 grouping! Notice the first three terms form a perfect square $(m - kn)^2$, followed by $- b^2$.',
        zh: '試試「三一併項法」：前三項正好組成完全平方 $(m - kn)^2$，最後再配 $-b^2$ 用平方差分解！',
      },
      checkpointPrompt: {
        en: `Rewrite the first three terms as $(m - ${a}n)^2$, giving $(m - ${a}n)^2 - ${b}^2$. Now apply $A^2 - B^2 = (A - B)(A + B)$.`,
        zh: `前三項化為 $(m - ${a}n)^2$，整式變成 $(m - ${a}n)^2 - ${b}^2$，再套用平方差公式。`,
      },
      workedSteps: [
        {
          en: `Group the first three terms: $(m^2 - ${2 * a}mn + ${a * a}n^2) - ${b * b} = (m - ${a}n)^2 - ${b}^2$.`,
          zh: `三一併項：$(m^2 - ${2 * a}mn + ${a * a}n^2) - ${b * b} = (m - ${a}n)^2 - ${b}^2$。`,
        },
        {
          en: `Apply difference of two squares: $${correctLatex}$.`,
          zh: `套用平方差公式得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: HKDSE Paper 1 Marked Price -> Discount -> Profit % Chain
  // Marked m% above cost, sold at d% discount -> exact integer overall profit %
  const combos: Array<{ m: number; d: number }> = [
    { m: 50, d: 20 }, // 1.5 * 0.8 = 1.20 -> +20%
    { m: 60, d: 25 }, // 1.6 * 0.75 = 1.20 -> +20%
    { m: 40, d: 10 }, // 1.4 * 0.9 = 1.26 -> +26%
    { m: 80, d: 25 }, // 1.8 * 0.75 = 1.35 -> +35%
    { m: 25, d: 20 }, // 1.25 * 0.8 = 1.00 -> wait pick non-zero!
    { m: 50, d: 10 }, // 1.5 * 0.9 = 1.35 -> +35%
    { m: 60, d: 15 }, // 1.6 * 0.85 = 1.36 -> +36%
    { m: 40, d: 20 }, // 1.4 * 0.8 = 1.12 -> +12%
    { m: 25, d: 12 }, // 1.25 * 0.88 = 1.10 -> +10%
  ].filter((c) => Math.round((1 + c.m / 100) * (1 - c.d / 100) * 100) !== 100);

  const { m, d } = pick(combos, rng);
  const profitPct = Math.round(((1 + m / 100) * (1 - d / 100) - 1) * 100);
  const wrongAdditive = m - d;
  const wrongSub = Math.max(1, profitPct - 5);
  const wrongAlt = profitPct + 10;

  return {
    id: `fac-t5-chain-${m}-${d}`,
    templateId: 'fac-t5-markup-discount-profit',
    seedKey: `fac-t5-chain:${m}:${d}`,
    nodeId: 'factorization_percent',
    tier: 5,
    format,
    topicTag: { en: 'HKDSE Paper 1 · Marked Price & Profit %', zh: 'HKDSE 卷一・標價與盈利百分率' },
    prompt: {
      en: `A jacket is marked $${m}\\%$ above its cost price. It is then sold at a discount of $${d}\\%$ on its marked price. Find the **percentage profit** (enter the number, e.g. \`20\` or \`20%\`).`,
      zh: `一件外套的標價較其成本高出 $${m}\\%$，其後按標價以 $${d}\\%$ 折扣售出。求**盈利百分率**（可輸入數字如 \`20\` 或 \`20%\`）。`,
    },
    inputPlaceholder: { en: `e.g. ${profitPct}%`, zh: `例如 ${profitPct}%` },
    options: buildMcOptions(
      `${profitPct}\\%`,
      [
        { latex: `${wrongAdditive}\\%`, mistakeCode: 'FAC-04' },
        { latex: `${wrongSub}\\%`, mistakeCode: 'FAC-05' },
        { latex: `${wrongAlt}\\%`, mistakeCode: 'FAC-05' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${profitPct}%`,
    canonicalLatex: `${profitPct}\\%`,
    requiredForm: 'percentage',
    wrongPatterns: [{ expr: `${wrongAdditive}`, mistakeCode: 'FAC-04' }],
    defaultMistakeCode: 'FAC-05',
    conceptualNudge: {
      en: 'Let Cost Price $= 100$. First find the Marked Price, then apply the discount to the Marked Price—do NOT simply subtract the two percentages!',
      zh: '設成本為 $100$，先算出標價，再對「標價」施加折扣——切勿直接將兩個百分率相減！',
    },
    checkpointPrompt: {
      en: `With Cost $= 100$, Marked Price $= ${100 + m}$. Now compute Selling Price $= ${100 + m} \\times (1 - ${d}\\%)$ and compare it to $100$.`,
      zh: `設成本 $= 100$，則標價 $= ${100 + m}$。售價為 $${100 + m} \\times (1 - ${d}\\%)$，再減去成本 $100$ 便是盈利百分率。`,
    },
    workedSteps: [
      {
        en: `Let Cost Price $= C$. Marked Price $= C(1 + ${m}\\%) = ${(1 + m / 100).toFixed(2)}C$.`,
        zh: `設成本為 $C$，則標價 $= ${(1 + m / 100).toFixed(2)}C$。`,
      },
      {
        en: `Selling Price $= ${(1 + m / 100).toFixed(2)}C \\times (1 - ${d}\\%) = ${(1 + profitPct / 100).toFixed(2)}C$.`,
        zh: `售價 $= ${(1 + m / 100).toFixed(2)}C \\times ${(1 - d / 100).toFixed(2)} = ${(1 + profitPct / 100).toFixed(2)}C$。`,
      },
      {
        en: `Percentage profit $= \\frac{${(1 + profitPct / 100).toFixed(2)}C - C}{C} \\times 100\\% = ${profitPct}\\%$.`,
        zh: `盈利百分率 $= ${profitPct}\\%$。`,
      },
    ],
  };
}

// Keep unused gcd import cleanly used for non-monic helper checks if extended
void gcd;

export function generateFactorizationPercentQuestion(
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
