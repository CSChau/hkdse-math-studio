import type { QuestionFormat, QuestionSpec, Tier } from '../../types';
import {
  buildMcOptions,
  formatLinearFactor,
  formatPoly,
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
        zh: `因式分解 $${exprLatex}$。`,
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
        zh: `$${k * a}$ 與 $${k * b}$ 的最大公因數是 $${k}$，而且兩項均含 $x$，因此應一次提取 $${k}x$。`,
      },
      workedSteps: [
        {
          en: `Identify the HCF of $${k * a}x^2$ and $${Math.abs(k * bSigned)}x$, which is $${k}x$.`,
          zh: `找出兩項的最大公因式：$${k}x$。`,
        },
        {
          en: `Factor out $${k}x$: $${exprLatex} = ${correctLatex}$.`,
          zh: `提取公因式 $${k}x$，得 $${correctLatex}$。`,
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
      en: `The price of a textbook is HK\\$${original}. If its price ${isIncrease ? 'increases' : 'decreases'} by $${rate}\\%$, find the new price.`,
      zh: `一本教科書原價為 HK\\$${original}。若其售價${isIncrease ? '上升' : '下降'}了 $${rate}\\%$，求新售價。`,
    },
    inputPlaceholder: { en: 'e.g. 240', zh: '例如 240' },
    options: buildMcOptions(
      `\\$${result}`,
      [
        { latex: `\\$${wrongOpposite}`, mistakeCode: 'FAC-04' },
        { latex: `\\$${delta}`, mistakeCode: 'FAC-04' },
        { latex: `\\$${original + (isIncrease ? rate : -rate)}`, mistakeCode: 'FAC-04' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${result}`,
    canonicalLatex: `\\$${result}`,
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
        en: `New price $= ${original} \\times ${isIncrease ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)} = \\$${result}$.`,
        zh: `新售價 $= ${original} \\times ${isIncrease ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)} = \\$${result}$。`,
      },
    ],
  };
}

function tier2(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 2, rng);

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
        zh: `因式分解 $${polyLatex}$。`,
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

  if (variant === 1) {
    // Difference of two squares a^2 x^2 - b^2 y^2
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
        zh: `因式分解 $${exprLatex}$。`,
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

  // Variant 2: HKDSE Paper 2 Weighted Group Percentage (original scenarios)
  const combos: Array<{ fPct: number; mRate: number; fRate: number }> = [
    { fPct: 40, mRate: 50, fRate: 80 }, // 30 + 32 = 62%
    { fPct: 30, mRate: 60, fRate: 80 }, // 42 + 24 = 66%
    { fPct: 60, mRate: 50, fRate: 75 }, // 20 + 45 = 65%
    { fPct: 40, mRate: 70, fRate: 45 }, // 42 + 18 = 60%
    { fPct: 25, mRate: 40, fRate: 80 }, // 30 + 20 = 50%
    { fPct: 45, mRate: 60, fRate: 40 }, // 33 + 18 = 51%
    { fPct: 35, mRate: 60, fRate: 80 }, // 39 + 28 = 67%
    { fPct: 60, mRate: 75, fRate: 50 }, // 30 + 30 = 60%
  ];
  const { fPct, mRate, fRate } = pick(combos, rng);
  const mPct = 100 - fPct;
  const overall = Math.round((mPct * mRate + fPct * fRate) / 100);
  const naiveAvg = Math.round((mRate + fRate) / 2);
  const swapped = Math.round((fPct * mRate + mPct * fRate) / 100);
  const complement = 100 - overall;

  const contexts = [
    {
      enGroup: 'sports club',
      enMember: 'members',
      enTrait: 'join the morning training',
      zhGroup: '體育會',
      zhMember: '會員',
      zhTrait: '參加晨早訓練',
    },
    {
      enGroup: 'secondary school',
      enMember: 'students',
      enTrait: 'travel to school by MTR',
      zhGroup: '中學',
      zhMember: '學生',
      zhTrait: '乘搭港鐵上學',
    },
    {
      enGroup: 'design studio',
      enMember: 'staff',
      enTrait: 'work in the Kowloon office',
      zhGroup: '設計公司',
      zhMember: '職員',
      zhTrait: '在九龍辦事處工作',
    },
  ];
  const ctx = pick(contexts, rng);

  return {
    id: `fac-t2-wgrp-${fPct}-${mRate}-${fRate}`,
    templateId: 'fac-t2-weighted-group',
    seedKey: `fac-t2-wgrp:${fPct}:${mRate}:${fRate}`,
    nodeId: 'factorization_percent',
    tier: 2,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Weighted Percentages', zh: 'HKDSE 卷二・分組百分率' },
    prompt: {
      en: `In a ${ctx.enGroup}, $${fPct}\\%$ of the ${ctx.enMember} are female. If $${mRate}\\%$ of the male ${ctx.enMember} and $${fRate}\\%$ of the female ${ctx.enMember} ${ctx.enTrait}, find the overall percentage of ${ctx.enMember} who ${ctx.enTrait}.`,
      zh: `在某${ctx.zhGroup}中，女${ctx.zhMember}佔 $${fPct}\\%$。若男${ctx.zhMember}中有 $${mRate}\\%$ 及女${ctx.zhMember}中有 $${fRate}\\%$ ${ctx.zhTrait}，求全體${ctx.zhMember}中${ctx.zhTrait}的百分率。`,
    },
    inputPlaceholder: { en: `e.g. ${overall}%`, zh: `例如 ${overall}%` },
    options: buildMcOptions(
      `${overall}\\%`,
      [
        { latex: `${naiveAvg}\\%`, mistakeCode: 'FAC-04' },
        { latex: `${swapped}\\%`, mistakeCode: 'FAC-04' },
        { latex: `${complement}\\%`, mistakeCode: 'FAC-04' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${overall}%`,
    canonicalLatex: `${overall}\\%`,
    requiredForm: 'percentage',
    defaultMistakeCode: 'FAC-04',
    conceptualNudge: {
      en: `Do not simply average $${mRate}\\%$ and $${fRate}\\%$—male and female groups have different sizes ($${mPct}\\%$ vs $${fPct}\\%$).`,
      zh: `切勿直接把 $${mRate}\\%$ 與 $${fRate}\\%$ 取平均！男女比例不同（男佔 $${mPct}\\%$，女佔 $${fPct}\\%$），須按人數比重加權計算。`,
    },
    checkpointPrompt: {
      en: `Assume $100$ ${ctx.enMember} in total: $${mPct}$ male and $${fPct}$ female. Compute $${mPct} \\times ${mRate}\\% + ${fPct} \\times ${fRate}\\%$.`,
      zh: `設總數為 $100$ 人：男佔 $${mPct}$ 人、女佔 $${fPct}$ 人。計算 $${mPct} \\times ${mRate}\\% + ${fPct} \\times ${fRate}\\%$。`,
    },
    workedSteps: [
      {
        en: `Male share $= 100\\% - ${fPct}\\% = ${mPct}\\%$.`,
        zh: `男${ctx.zhMember}佔全體比例 $= 100\\% - ${fPct}\\% = ${mPct}\\%$。`,
      },
      {
        en: `Overall percentage $= ${mPct}\\% \\times ${mRate}\\% + ${fPct}\\% \\times ${fRate}\\% = ${(mPct * mRate) / 100}\\% + ${(fPct * fRate) / 100}\\% = ${overall}\\%$.`,
        zh: `整體百分率 $= ${mPct}\\% \\times ${mRate}\\% + ${fPct}\\% \\times ${fRate}\\% = ${overall}\\%$。`,
      },
    ],
  };
}

function tier3(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 2, rng);

  if (variant === 0) {
    // Common factor + Difference of squares: k x^2 - k a^2 = k(x - a)(x + a)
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
      topicTag: { en: 'Multi-Step Factorization', zh: '多步因式分解' },
      prompt: {
        en: `Factorize $${exprLatex}$ **completely**.`,
        zh: `**完全**因式分解 $${exprLatex}$。`,
      },
      inputPlaceholder: { en: `e.g. ${k}(x - ${a})(x + ${a})`, zh: `例如 ${k}(x - ${a})(x + ${a})` },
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
        zh: '先提取數字公因數，再仔細觀察剩下的二次括號是否符合平方差公式！',
      },
      checkpointPrompt: {
        en: `After pulling out $${k}$, you get $${k}(x^2 - ${a * a})$. Can $x^2 - ${a * a}$ be split further using $a^2 - b^2$?`,
        zh: `提取 $${k}$ 後得 $${k}(x^2 - ${a * a})$。括號內的 $x^2 - ${a * a}$ 還能繼續用平方差分解嗎？`,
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

  if (variant === 1) {
    // Reverse percentage (Cost Price from Selling Price and Profit/Loss %)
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
        en: `A shop sells a watch for HK\\$${selling} at a ${isProfit ? 'profit' : 'loss'} of $${rate}\\%$. Find the **cost price** of the watch.`,
        zh: `一間商店以 HK\\$${selling} 售出一隻手錶，${isProfit ? '獲利' : '虧蝕'} $${rate}\\%$。求該手錶的**成本**。`,
      },
      inputPlaceholder: { en: 'e.g. 400', zh: '例如 400' },
      options: buildMcOptions(
        `\\$${cost}`,
        [
          { latex: `\\$${wrongReverse}`, mistakeCode: 'FAC-04' },
          { latex: `\\$${wrongOpposite}`, mistakeCode: 'FAC-04' },
          { latex: `\\$${selling + (isProfit ? -rate : rate)}`, mistakeCode: 'FAC-04' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${cost}`,
      canonicalLatex: `\\$${cost}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [{ expr: `${wrongReverse}`, mistakeCode: 'FAC-04' }],
      defaultMistakeCode: 'FAC-04',
      conceptualNudge: {
        en: 'Profit/loss percentage is ALWAYS calculated on the Cost Price, not the Selling Price. Let $C$ be the cost price and write an equation first.',
        zh: '盈利或虧蝕百分率永遠以「成本」作基數（$100\\%$），並非以售價作基數！試設成本為 $C$ 並列出方程。',
      },
      checkpointPrompt: {
        en: `Set up $C(1 ${isProfit ? '+' : '-'} ${rate}\\%) = ${selling}$. Divide $${selling}$ by $${isProfit ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)}$.`,
        zh: `列式 $C(1 ${isProfit ? '+' : '-'} ${rate}\\%) = ${selling}$。應將 $${selling}$ 除以 $${isProfit ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)}$！`,
      },
      workedSteps: [
        {
          en: `Let the cost price be HK\\$$C$. Then $C(1 ${isProfit ? '+' : '-'} ${rate}\\%) = ${selling}$.`,
          zh: `設成本為 HK\\$$C$，則 $C(1 ${isProfit ? '+' : '-'} ${rate}\\%) = ${selling}$。`,
        },
        {
          en: `$C = \\dfrac{${selling}}{${isProfit ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)}} = \\$${cost}$.`,
          zh: `$C = \\dfrac{${selling}}{${isProfit ? (1 + rate / 100).toFixed(2) : (1 - rate / 100).toFixed(2)}} = \\$${cost}$。`,
        },
      ],
    };
  }

  // Variant 2: HKDSE Paper 2 Cost vs Selling Price Base Comparison
  // Cost is x% lower than selling price; profit % is p% => x = 100p / (100 + p)
  const pairs: Array<{ p: number; x: number }> = [
    { p: 25, x: 20 },
    { p: 60, x: 37.5 },
    { p: 100, x: 50 },
    { p: 150, x: 60 },
    { p: 300, x: 75 },
  ];
  const { p, x } = pick(pairs, rng);
  const items = [
    { en: 'backpack', zh: '背囊' },
    { en: 'headset', zh: '耳機' },
    { en: 'desk lamp', zh: '檯燈' },
    { en: 'calculator', zh: '計算機' },
  ];
  const item = pick(items, rng);

  return {
    id: `fac-t3-base-${p}-${x}`,
    templateId: 'fac-t3-cost-vs-selling-base',
    seedKey: `fac-t3-base:${p}:${x}`,
    nodeId: 'factorization_percent',
    tier: 3,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Percentage Base Swap', zh: 'HKDSE 卷二・成本與售價基數轉換' },
    prompt: {
      en: `The cost of a ${item.en} is $x\\%$ lower than its selling price. After selling the ${item.en}, the percentage profit is $${p}\\%$. Find $x$.`,
      zh: `一個${item.zh}的成本較其售價低 $x\\%$。售出該${item.zh}後，盈利百分率為 $${p}\\%$。求 $x$。`,
    },
    inputPlaceholder: { en: `e.g. ${x}`, zh: `例如 ${x}` },
    options: buildMcOptions(
      `${x}`,
      [
        { latex: `${p}`, mistakeCode: 'FAC-04' },
        { latex: `${100 - x}`, mistakeCode: 'FAC-04' },
        { latex: `${x + 15}`, mistakeCode: 'FAC-04' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${x}`,
    canonicalLatex: `${x}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'FAC-04',
    conceptualNudge: {
      en: `Notice the two different bases! Profit ($${p}\\%$) uses **Cost Price** as the base, while "$x\\%$ lower than selling price" uses **Selling Price** as the base.`,
      zh: `留意兩個不同的百分率基數：盈利百分率 $${p}\\%$ 以「成本」為基數，而「較售價低 $x\\%$」是以「售價」為基數！`,
    },
    checkpointPrompt: {
      en: `Let Cost $= 100$. Then Selling Price $= ${100 + p}$. Now compute $\\frac{\\text{Selling} - \\text{Cost}}{\\text{Selling}} \\times 100\\% = \\frac{${p}}{${100 + p}} \\times 100\\%$.`,
      zh: `設成本 $= 100$，則售價 $= ${100 + p}$。因此 $x = \\frac{${100 + p} - 100}{${100 + p}} \\times 100 = \\frac{${p}}{${100 + p}} \\times 100$。`,
    },
    workedSteps: [
      {
        en: `Let Cost Price $= 100$. Since profit is $${p}\\%$, Selling Price $= 100(1 + ${p}\\%) = ${100 + p}$.`,
        zh: `設成本 $= 100$，因盈利為 $${p}\\%$，故售價 $= ${100 + p}$。`,
      },
      {
        en: `$x = \\dfrac{${100 + p} - 100}{${100 + p}} \\times 100 = \\dfrac{${p}}{${100 + p}} \\times 100 = ${x}$.`,
        zh: `$x = \\dfrac{${p}}{${100 + p}} \\times 100 = ${x}$。`,
      },
    ],
  };
}

function tier4(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 2, rng);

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
      topicTag: { en: 'HKDSE Grouping & Identities', zh: 'HKDSE 併項法與恆等式' },
      prompt: {
        en: `Factorize $${exprLatex}$ completely.`,
        zh: `因式分解 $${exprLatex}$。`,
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
        zh: '採用「二二併項」：前兩項用平方差分解，後兩項提取公因數，看看能否出現共同括號！',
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

  if (variant === 1) {
    // HKDSE Paper 2 Multi-Period Compound Interest (half-yearly / quarterly / monthly, nearest dollar!)
    const configs: Array<{
      P: number;
      r: number;
      n: number;
      k: number;
      enPeriod: string;
      zhPeriod: string;
    }> = [
      { P: 20000, r: 6, n: 3, k: 2, enPeriod: 'half-yearly', zhPeriod: '每半年' },
      { P: 30000, r: 8, n: 2, k: 4, enPeriod: 'quarterly', zhPeriod: '每季' },
      { P: 40000, r: 6, n: 2, k: 12, enPeriod: 'monthly', zhPeriod: '每月' },
      { P: 25000, r: 4, n: 3, k: 4, enPeriod: 'quarterly', zhPeriod: '每季' },
      { P: 50000, r: 6, n: 2, k: 2, enPeriod: 'half-yearly', zhPeriod: '每半年' },
      { P: 60000, r: 3, n: 2, k: 12, enPeriod: 'monthly', zhPeriod: '每月' },
      { P: 15000, r: 8, n: 3, k: 2, enPeriod: 'half-yearly', zhPeriod: '每半年' },
      { P: 80000, r: 4, n: 2, k: 4, enPeriod: 'quarterly', zhPeriod: '每季' },
    ];
    const { P, r, n, k, enPeriod, zhPeriod } = pick(configs, rng);
    const totalPeriods = n * k;
    const ratePerPeriod = r / (100 * k);
    const amount = Math.round(P * Math.pow(1 + ratePerPeriod, totalPeriods));
    const interest = Math.round(P * (Math.pow(1 + ratePerPeriod, totalPeriods) - 1));
    const simpleInterest = Math.round((P * r * n) / 100);
    const yearlyInterest = Math.round(P * (Math.pow(1 + r / 100, n) - 1));
    const fmtP = P.toLocaleString('en-US');

    return {
      id: `fac-t4-mci-${P}-${r}-${n}-${k}`,
      templateId: 'fac-t4-multi-period-compound',
      seedKey: `fac-t4-mci:${P}:${r}:${n}:${k}`,
      nodeId: 'factorization_percent',
      tier: 4,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Compound Interest', zh: 'HKDSE 卷二・複利息計算' },
      prompt: {
        en: `A sum of HK\\$${fmtP} is deposited at an interest rate of $${r}\\%$ per annum for $${n}$ years, **compounded ${enPeriod}**. Find the **interest** earned, correct to the nearest dollar.`,
        zh: `將本金 HK\\$${fmtP} 存入銀行，年利率為 $${r}\\%$，存款期為 $${n}$ 年，**${zhPeriod}計算複利息一次**。求所得的**利息**（準確至最接近的元）。`,
      },
      inputPlaceholder: { en: `e.g. ${interest}`, zh: `例如 ${interest}` },
      options: buildMcOptions(
        `\\$${interest.toLocaleString('en-US')}`,
        [
          { latex: `\\$${simpleInterest.toLocaleString('en-US')}`, mistakeCode: 'FAC-05' },
          { latex: `\\$${yearlyInterest.toLocaleString('en-US')}`, mistakeCode: 'FAC-05' },
          { latex: `\\$${amount.toLocaleString('en-US')}`, mistakeCode: 'FAC-05' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${interest}`,
      canonicalLatex: `\\$${interest.toLocaleString('en-US')}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [
        { expr: `${simpleInterest}`, mistakeCode: 'FAC-05' },
        { expr: `${yearlyInterest}`, mistakeCode: 'FAC-05' },
        { expr: `${amount}`, mistakeCode: 'FAC-05' },
      ],
      defaultMistakeCode: 'FAC-05',
      conceptualNudge: {
        en: `Compounded ${enPeriod} means $${k}$ periods per year! Divide the annual rate by $${k}$ and multiply the years by $${k}$, then subtract the principal $P$.`,
        zh: `${zhPeriod}計算複利息代表每年有 $${k}$ 期！須把年利率除以 $${k}$、總年數乘以 $${k}$，最後減去本金 $P$ 求利息。`,
      },
      checkpointPrompt: {
        en: `Use $I = ${P}\\left(1 + \\frac{${r}\\%}{${k}}\\right)^{${n} \\times ${k}} - ${P} = ${P}\\left(1 + \\frac{${r}}{${100 * k}}\\right)^{${totalPeriods}} - ${P}$.`,
        zh: `代入公式 $I = ${P}\\left(1 + \\frac{${r}\\%}{${k}}\\right)^{${totalPeriods}} - ${P}$，再四捨五入至最接近的元。`,
      },
      workedSteps: [
        {
          en: `Number of periods $= ${n} \\times ${k} = ${totalPeriods}$; rate per period $= \\frac{${r}\\%}{${k}}$.`,
          zh: `總期數 $= ${n} \\times ${k} = ${totalPeriods}$；每期利率 $= \\frac{${r}\\%}{${k}}$。`,
        },
        {
          en: `Interest $= ${P}\\left(1 + \\frac{${r}\\%}{${k}}\\right)^{${totalPeriods}} - ${P} \\approx \\$${interest.toLocaleString('en-US')}$.`,
          zh: `複利息 $= ${P}\\left(1 + \\frac{${r}\\%}{${k}}\\right)^{${totalPeriods}} - ${P} \\approx \\$${interest.toLocaleString('en-US')}$。`,
        },
      ],
    };
  }

  // Variant 2: HKDSE Paper 2 Successive Percentage Increase then Decrease
  const combos: Array<{ inc: number; dec: number }> = [
    { inc: 60, dec: 50 }, // 1.6*0.5 = 0.80 -> -20%
    { inc: 50, dec: 40 }, // 1.5*0.6 = 0.90 -> -10%
    { inc: 70, dec: 60 }, // 1.7*0.4 = 0.68 -> -32%
    { inc: 80, dec: 50 }, // 1.8*0.5 = 0.90 -> -10%
    { inc: 40, dec: 30 }, // 1.4*0.7 = 0.98 -> -2%
    { inc: 30, dec: 30 }, // 1.3*0.7 = 0.91 -> -9%
    { inc: 20, dec: 20 }, // 1.2*0.8 = 0.96 -> -4%
    { inc: 25, dec: 40 }, // 1.25*0.6 = 0.75 -> -25%
    { inc: 50, dec: 20 }, // 1.5*0.8 = 1.20 -> +20%
  ];
  const { inc, dec } = pick(combos, rng);
  const netPct = Math.round(((1 + inc / 100) * (1 - dec / 100) - 1) * 100);
  const naive = inc - dec;
  const correctLatex = `${netPct > 0 ? '+' : ''}${netPct}\\%`;

  return {
    id: `fac-t4-succ-${inc}-${dec}`,
    templateId: 'fac-t4-successive-pct',
    seedKey: `fac-t4-succ:${inc}:${dec}`,
    nodeId: 'factorization_percent',
    tier: 4,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Successive % Change', zh: 'HKDSE 卷二・連續百分變化' },
    prompt: {
      en: `The price of a collectible is first increased by $${inc}\\%$ and then decreased by $${dec}\\%$. Find the overall **percentage change** in the price.`,
      zh: `一件收藏品的售價先上升 $${inc}\\%$，其後再下跌 $${dec}\\%$。求該售價的整體**百分變化**。`,
    },
    inputPlaceholder: { en: `e.g. ${netPct}%`, zh: `例如 ${netPct}%` },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `${naive > 0 ? '+' : ''}${naive}\\%`, mistakeCode: 'FAC-04' },
        { latex: `${-netPct > 0 ? '+' : ''}${-netPct}\\%`, mistakeCode: 'FAC-04' },
        { latex: `${netPct - 10}\\%`, mistakeCode: 'FAC-04' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${netPct}%`,
    canonicalLatex: correctLatex,
    requiredForm: 'percentage',
    wrongPatterns: [{ expr: `${naive}`, mistakeCode: 'FAC-04' }],
    defaultMistakeCode: 'FAC-04',
    conceptualNudge: {
      en: 'Never add or subtract successive percentages directly! Multiply the two scale factors $(1 + p\\%)(1 - q\\%)$ and subtract $1$.',
      zh: '連續百分變化切勿直接加減！須將兩個倍率相乘：$(1 + p\\%)(1 - q\\%) - 1$。',
    },
    checkpointPrompt: {
      en: `Compute $(1 + ${inc / 100})(1 - ${dec / 100}) = ${((1 + inc / 100) * (1 - dec / 100)).toFixed(2)}$, then subtract $1$ and convert to a percentage.`,
      zh: `計算 $(1 + ${inc / 100})(1 - ${dec / 100}) = ${((1 + inc / 100) * (1 - dec / 100)).toFixed(2)}$，減 $1$ 再化為百分數。`,
    },
    workedSteps: [
      {
        en: `New value $= \\text{Original} \\times (1 + ${inc}\\%)(1 - ${dec}\\%) = ${((1 + inc / 100) * (1 - dec / 100)).toFixed(2)} \\times \\text{Original}$.`,
        zh: `新售價 $= \\text{原價} \\times ${(1 + inc / 100).toFixed(2)} \\times ${(1 - dec / 100).toFixed(2)} = ${((1 + inc / 100) * (1 - dec / 100)).toFixed(2)} \\times \\text{原價}$。`,
      },
      {
        en: `Percentage change $= (${((1 + inc / 100) * (1 - dec / 100)).toFixed(2)} - 1) \\times 100\\% = ${correctLatex}$.`,
        zh: `整體百分變化 $= ${correctLatex}$。`,
      },
    ],
  };
}

function tier5(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 3, rng);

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

  if (variant === 1) {
    // HKDSE Marked Price -> Discount -> Profit % Chain
    const combos: Array<{ m: number; d: number }> = [
      { m: 50, d: 20 },
      { m: 60, d: 25 },
      { m: 40, d: 10 },
      { m: 80, d: 25 },
      { m: 50, d: 10 },
      { m: 60, d: 15 },
      { m: 40, d: 20 },
      { m: 25, d: 12 },
    ];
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
      topicTag: { en: 'HKDSE Paper 2 · Marked Price & Profit %', zh: 'HKDSE 卷二・標價與盈利百分率' },
      prompt: {
        en: `A jacket is marked $${m}\\%$ above its cost price. It is then sold at a discount of $${d}\\%$ on its marked price. Find the **percentage profit**.`,
        zh: `一件外套的標價較其成本高出 $${m}\\%$，其後按標價以 $${d}\\%$ 折扣售出。求**盈利百分率**。`,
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

  if (variant === 2) {
    // HKDSE Paper 2 Classic: Two items sold at EQUAL selling price, +p% gain on one, -p% loss on the other!
    const pairs: Array<{ p: number; S: number }> = [
      { p: 20, S: 480 },
      { p: 20, S: 720 },
      { p: 20, S: 1200 },
      { p: 25, S: 600 },
      { p: 25, S: 900 },
      { p: 25, S: 1500 },
      { p: 10, S: 990 },
      { p: 10, S: 1980 },
    ];
    const { p, S } = pick(pairs, rng);
    const c1 = Math.round(S / (1 + p / 100));
    const c2 = Math.round(S / (1 - p / 100));
    const totalCost = c1 + c2;
    const totalRev = 2 * S;
    const loss = totalCost - totalRev;
    const fmtS = S.toLocaleString('en-US');
    const fmtLoss = loss.toLocaleString('en-US');
    const fmtDoubleLoss = (loss * 2).toLocaleString('en-US');

    return {
      id: `fac-t5-eqsell-${p}-${S}`,
      templateId: 'fac-t5-equal-selling-trap',
      seedKey: `fac-t5-eqsell:${p}:${S}`,
      nodeId: 'factorization_percent',
      tier: 5,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Equal Selling Price Trap', zh: 'HKDSE 卷二・同售價盈虧陷阱' },
      prompt: {
        en: `A merchant sells two cameras for HK\\$${fmtS} each. He gains $${p}\\%$ on one camera and loses $${p}\\%$ on the other. After the two transactions, the merchant:`,
        zh: `一名商人以每部 HK\\$${fmtS} 售出兩部相機。他在第一部賺得 $${p}\\%$，但在第二部虧蝕 $${p}\\%$。完成兩宗交易後，該商人：`,
      },
      options: buildMcOptions(
        `-${loss}`,
        [
          {
            latex: '0',
            label: { en: 'has no gain and no loss', zh: '沒有盈利亦沒有虧蝕' },
            mistakeCode: 'FAC-04',
          },
          {
            latex: `+${loss}`,
            label: { en: `gains HK\\$${fmtLoss}`, zh: `盈利 HK\\$${fmtLoss}` },
            mistakeCode: 'FAC-04',
          },
          {
            latex: `-${loss * 2}`,
            label: { en: `loses HK\\$${fmtDoubleLoss}`, zh: `虧蝕 HK\\$${fmtDoubleLoss}` },
            mistakeCode: 'FAC-05',
          },
        ],
        rng,
        { en: `loses HK\\$${fmtLoss}`, zh: `虧蝕 HK\\$${fmtLoss}` }
      ),
      answerType: 'numeric',
      canonicalAnswer: `${-loss}`,
      canonicalLatex: `-\\$${fmtLoss}`,
      requiredForm: 'simplified_numeric',
      defaultMistakeCode: 'FAC-04',
      conceptualNudge: {
        en: 'Do NOT assume $+p\\%$ and $-p\\%$ cancel out! The two cameras have **different cost prices** because both percentages are based on cost, not selling price.',
        zh: '切勿以為賺 $p\\%$ 與蝕 $p\\%$ 會互相抵消！兩部相機的「成本」並不相同，必須先分別反求兩部相機的成本。',
      },
      checkpointPrompt: {
        en: `Cost 1 $= \\frac{${S}}{${(1 + p / 100).toFixed(2)}} = ${c1}$; Cost 2 $= \\frac{${S}}{${(1 - p / 100).toFixed(2)}} = ${c2}$. Compare total cost $${totalCost}$ with total selling price $${totalRev}$.`,
        zh: `第一部成本 $= ${c1}$，第二部成本 $= ${c2}$；比較總成本 HK\\$${totalCost} 與總售價 HK\\$${totalRev}。`,
      },
      workedSteps: [
        {
          en: `Cost of first camera $= \\dfrac{${S}}{1 + ${p}\\%} = \\$${c1}$; cost of second camera $= \\dfrac{${S}}{1 - ${p}\\%} = \\$${c2}$.`,
          zh: `兩部相機成本分別為 $\\dfrac{${S}}{1 + ${p}\\%} = \\$${c1}$ 及 $\\dfrac{${S}}{1 - ${p}\\%} = \\$${c2}$。`,
        },
        {
          en: `Total cost $= \\$${totalCost}$, total selling price $= 2 \\times \\$${S} = \\$${totalRev}$.`,
          zh: `總成本 $= \\$${totalCost}$，總售價 $= \\$${totalRev}$。`,
        },
        {
          en: `Overall result: loses HK\\$${fmtLoss}.`,
          zh: `整體結果：虧蝕 HK\\$${fmtLoss}。`,
        },
      ],
    };
  }

  // Variant 3: HKDSE Paper 2 Classic Three-Person Percentage Chain
  const chains: Array<{ p: number; q: number; chloe: number }> = [
    { p: 20, q: 25, chloe: 4000 }, // B=3000, A=3600
    { p: 20, q: 25, chloe: 8000 }, // B=6000, A=7200
    { p: 25, q: 40, chloe: 8000 }, // B=4800, A=6000
    { p: 50, q: 20, chloe: 5000 }, // B=4000, A=6000
    { p: 20, q: 30, chloe: 10000 }, // B=7000, A=8400
    { p: 40, q: 25, chloe: 8000 }, // B=6000, A=8400
    { p: 25, q: 36, chloe: 5000 }, // B=3200, A=4000
  ];
  const { p, q, chloe } = pick(chains, rng);
  const ben = Math.round(chloe * (1 - q / 100));
  const alex = Math.round(ben * (1 + p / 100));
  const wrongLinear = Math.round(alex * (1 - p / 100) * (1 + q / 100));
  const wrongForward = Math.round(alex * (1 + p / 100) * (1 - q / 100));

  return {
    id: `fac-t5-3chain-${p}-${q}-${chloe}`,
    templateId: 'fac-t5-three-person-chain',
    seedKey: `fac-t5-3chain:${p}:${q}:${chloe}`,
    nodeId: 'factorization_percent',
    tier: 5,
    format,
    topicTag: { en: 'HKDSE Paper 2 · 3-Step Percentage Chain', zh: 'HKDSE 卷二・三者百分關係鏈' },
    prompt: {
      en: `Alex's monthly savings is $${p}\\%$ higher than Ben's, while Ben's monthly savings is $${q}\\%$ lower than Chloe's. If Alex's monthly savings is HK\\$${alex.toLocaleString('en-US')}, find Chloe's monthly savings.`,
      zh: `子軒的每月儲蓄較志明高 $${p}\\%$，而志明的每月儲蓄較嘉欣低 $${q}\\%$。已知子軒的每月儲蓄為 HK\\$${alex.toLocaleString('en-US')}，求嘉欣的每月儲蓄。`,
    },
    inputPlaceholder: { en: `e.g. ${chloe}`, zh: `例如 ${chloe}` },
    options: buildMcOptions(
      `\\$${chloe.toLocaleString('en-US')}`,
      [
        { latex: `\\$${ben.toLocaleString('en-US')}`, mistakeCode: 'FAC-04' },
        { latex: `\\$${wrongLinear.toLocaleString('en-US')}`, mistakeCode: 'FAC-04' },
        { latex: `\\$${wrongForward.toLocaleString('en-US')}`, mistakeCode: 'FAC-05' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${chloe}`,
    canonicalLatex: `\\$${chloe.toLocaleString('en-US')}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'FAC-04',
    conceptualNudge: {
      en: 'Work backward one link at a time: first divide Alex by $(1 + p\\%)$ to get Ben, then divide Ben by $(1 - q\\%)$ to get Chloe!',
      zh: '逐層逆向推算：先由子軒除以 $(1 + p\\%)$ 求志明，再由志明除以 $(1 - q\\%)$ 求嘉欣！',
    },
    checkpointPrompt: {
      en: `Ben $= \\frac{${alex}}{${(1 + p / 100).toFixed(2)}} = ${ben}$. Now find Chloe $= \\frac{${ben}}{${(1 - q / 100).toFixed(2)}}$.`,
      zh: `志明儲蓄 $= \\frac{${alex}}{${(1 + p / 100).toFixed(2)}} = ${ben}$；嘉欣儲蓄 $= \\frac{${ben}}{${(1 - q / 100).toFixed(2)}}$。`,
    },
    workedSteps: [
      {
        en: `Ben's savings $= \\dfrac{${alex}}{1 + ${p}\\%} = \\$${ben.toLocaleString('en-US')}$.`,
        zh: `志明每月儲蓄 $= \\dfrac{${alex}}{1 + ${p}\\%} = \\$${ben.toLocaleString('en-US')}$。`,
      },
      {
        en: `Chloe's savings $= \\dfrac{${ben}}{1 - ${q}\\%} = \\$${chloe.toLocaleString('en-US')}$.`,
        zh: `嘉欣每月儲蓄 $= \\dfrac{${ben}}{1 - ${q}\\%} = \\$${chloe.toLocaleString('en-US')}$。`,
      },
    ],
  };
}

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
