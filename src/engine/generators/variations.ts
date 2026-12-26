import type { QuestionFormat, QuestionSpec, Tier } from '../../types';
import {
  buildMcOptions,
  pick,
  randInt,
  type Rng,
} from '../mathUtils';

function tier1(format: QuestionFormat, rng: Rng): QuestionSpec {
  // Direct variation y = k x
  const k = randInt(2, 9, rng);
  const x1 = randInt(2, 7, rng);
  const x2 = pick([3, 4, 5, 6, 8, 9, 10, 12].filter((v) => v !== x1), rng);
  const y1 = k * x1;
  const y2 = k * x2;
  const wrongDiff = y1 + (x2 - x1);
  const wrongInv = Math.max(1, Math.round((y1 * x1) / x2));

  return {
    id: `var-t1-dir-${k}-${x1}-${x2}`,
    templateId: 'var-t1-direct',
    seedKey: `var-t1-dir:${k}:${x1}:${x2}`,
    nodeId: 'variations',
    tier: 1,
    format,
    topicTag: { en: 'Direct Variation', zh: '正變關係' },
    prompt: {
      en: `It is given that $y$ **varies directly** as $x$. When $x = ${x1}$, $y = ${y1}$. Find the value of $y$ when $x = ${x2}$.`,
      zh: `已知 $y$ 隨 $x$ **正變**。當 $x = ${x1}$ 時，$y = ${y1}$。求當 $x = ${x2}$ 時 $y$ 的值。`,
    },
    inputPlaceholder: { en: `e.g. ${y2}`, zh: `例如 ${y2}` },
    options: buildMcOptions(
      `${y2}`,
      [
        { latex: `${wrongDiff}`, mistakeCode: 'VAR-03' },
        { latex: `${wrongInv !== y2 ? wrongInv : y2 + k}`, mistakeCode: 'VAR-01' },
        { latex: `${k}`, mistakeCode: 'VAR-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${y2}`,
    canonicalLatex: `${y2}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [
      { expr: `${k}`, mistakeCode: 'VAR-03' },
      { expr: `${wrongDiff}`, mistakeCode: 'VAR-03' },
    ],
    defaultMistakeCode: 'VAR-03',
    conceptualNudge: {
      en: 'Write $y = kx$ (where $k \\neq 0$), use the first pair $(x, y)$ to solve for $k$, then substitute the new $x$.',
      zh: '先設 $y = kx$（其中 $k \\neq 0$），代入第一組數據求常數 $k$，再代入新的 $x$ 值！',
    },
    checkpointPrompt: {
      en: `From $${y1} = k(${x1})$, we get $k = ${k}$. Now evaluate $y = ${k}(${x2})$.`,
      zh: `由 $${y1} = k(${x1})$ 得 $k = ${k}$，再算 $y = ${k} \\times ${x2}$。`,
    },
    workedSteps: [
      {
        en: `Let $y = kx$ ($k \\neq 0$). Substituting $x = ${x1}, y = ${y1}$ gives $k = \\frac{${y1}}{${x1}} = ${k}$.`,
        zh: `設 $y = kx$（$k \\neq 0$），代入得 $k = \\frac{${y1}}{${x1}} = ${k}$。`,
      },
      {
        en: `When $x = ${x2}$, $y = ${k}(${x2}) = ${y2}$.`,
        zh: `當 $x = ${x2}$ 時，$y = ${k}(${x2}) = ${y2}$。`,
      },
    ],
  };
}

function tier2(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Inverse variation y = k / x with exact integer y1, y2
    const pairs: Array<[number, number, number]> = [
      [2, 6, 36], [3, 4, 48], [2, 5, 40], [4, 6, 72], [3, 8, 96],
      [4, 5, 60], [2, 9, 54], [3, 5, 45], [6, 8, 96], [4, 9, 72],
    ];
    const [x1, x2, k] = pick(pairs, rng);
    const y1 = k / x1;
    const y2 = k / x2;
    const wrongDirect = Math.round((y1 * x2) / x1);

    return {
      id: `var-t2-inv-${x1}-${x2}-${k}`,
      templateId: 'var-t2-inverse',
      seedKey: `var-t2-inv:${x1}:${x2}:${k}`,
      nodeId: 'variations',
      tier: 2,
      format,
      topicTag: { en: 'Inverse Variation', zh: '反變關係' },
      prompt: {
        en: `It is given that $y$ **varies inversely** as $x$. When $x = ${x1}$, $y = ${y1}$. Find the value of $y$ when $x = ${x2}$.`,
        zh: `已知 $y$ 隨 $x$ **反變**。當 $x = ${x1}$ 時，$y = ${y1}$。求當 $x = ${x2}$ 時 $y$ 的值。`,
      },
      inputPlaceholder: { en: `e.g. ${y2}`, zh: `例如 ${y2}` },
      options: buildMcOptions(
        `${y2}`,
        [
          { latex: `${wrongDirect}`, mistakeCode: 'VAR-01' },
          { latex: `${k}`, mistakeCode: 'VAR-03' },
          { latex: `${Math.max(1, y1 - (x2 - x1))}`, mistakeCode: 'VAR-01' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${y2}`,
      canonicalLatex: `${y2}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [
        { expr: `${wrongDirect}`, mistakeCode: 'VAR-01' },
        { expr: `${k}`, mistakeCode: 'VAR-03' },
      ],
      defaultMistakeCode: 'VAR-01',
      conceptualNudge: {
        en: 'For inverse variation, write $y = \\frac{k}{x}$, so $xy = k$ stays constant! Notice when $x$ increases, $y$ must decrease.',
        zh: '反變代表 $y = \\frac{k}{x}$（即 $xy = k$ 保持不變）！留意當 $x$ 增大時，$y$ 必須變小。',
      },
      checkpointPrompt: {
        en: `Find $k = x_1 y_1 = ${x1} \\times ${y1} = ${k}$. Then divide $k$ by $x = ${x2}$.`,
        zh: `先求 $k = ${x1} \\times ${y1} = ${k}$，再計算 $y = \\frac{${k}}{${x2}}$。`,
      },
      workedSteps: [
        {
          en: `Let $y = \\frac{k}{x}$ ($k \\neq 0$). Then $k = ${x1} \\times ${y1} = ${k}$.`,
          zh: `設 $y = \\frac{k}{x}$（$k \\neq 0$），則 $k = ${x1} \\times ${y1} = ${k}$。`,
        },
        {
          en: `When $x = ${x2}$, $y = \\frac{${k}}{${x2}} = ${y2}$.`,
          zh: `當 $x = ${x2}$ 時，$y = \\frac{${k}}{${x2}} = ${y2}$。`,
        },
      ],
    };
  }

  // Variant 1: Direct variation with x^2 or sqrt(x)
  const useSqrt = randInt(0, 1, rng) === 1;
  if (useSqrt) {
    const k = randInt(3, 8, rng);
    const s1 = pick([2, 3, 4] as const, rng);
    const s2 = pick([3, 4, 5, 6, 7].filter((v) => v !== s1), rng);
    const x1 = s1 * s1;
    const x2 = s2 * s2;
    const y1 = k * s1;
    const y2 = k * s2;
    const wrongLinear = Math.round((y1 * x2) / x1);

    return {
      id: `var-t2-sqrt-${k}-${s1}-${s2}`,
      templateId: 'var-t2-sqrt-direct',
      seedKey: `var-t2-sqrt:${k}:${s1}:${s2}`,
      nodeId: 'variations',
      tier: 2,
      format,
      topicTag: { en: 'Variation with Square Root', zh: '與平方根正變' },
      prompt: {
        en: `It is given that $y$ varies directly as $\\sqrt{x}$. When $x = ${x1}$, $y = ${y1}$. Find the value of $y$ when $x = ${x2}$.`,
        zh: `已知 $y$ 隨 $\\sqrt{x}$ 正變。當 $x = ${x1}$ 時，$y = ${y1}$。求當 $x = ${x2}$ 時 $y$ 的值。`,
      },
      inputPlaceholder: { en: `e.g. ${y2}`, zh: `例如 ${y2}` },
      options: buildMcOptions(
        `${y2}`,
        [
          { latex: `${wrongLinear !== y2 ? wrongLinear : y2 + k}`, mistakeCode: 'VAR-02' },
          { latex: `${k * x2}`, mistakeCode: 'VAR-02' },
          { latex: `${k}`, mistakeCode: 'VAR-03' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${y2}`,
      canonicalLatex: `${y2}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [
        { expr: `${wrongLinear}`, mistakeCode: 'VAR-02' },
        { expr: `${k * x2}`, mistakeCode: 'VAR-02' },
      ],
      defaultMistakeCode: 'VAR-02',
      conceptualNudge: {
        en: 'Watch the square root! Write $y = k\\sqrt{x}$—do not use $y = kx$.',
        zh: '小心「平方根」字眼！公式應為 $y = k\\sqrt{x}$，切勿直接寫成 $y = kx$。',
      },
      checkpointPrompt: {
        en: `Since $\\sqrt{${x1}} = ${s1}$, we get $k = \\frac{${y1}}{${s1}} = ${k}$. Now use $\\sqrt{${x2}} = ${s2}$.`,
        zh: `因 $\\sqrt{${x1}} = ${s1}$，得 $k = ${k}$；再代入 $\\sqrt{${x2}} = ${s2}$ 計算 $y$。`,
      },
      workedSteps: [
        {
          en: `Let $y = k\\sqrt{x}$ ($k \\neq 0$). Substituting $(${x1}, ${y1})$: $${y1} = k\\sqrt{${x1}} = ${s1}k \\Rightarrow k = ${k}$.`,
          zh: `設 $y = k\\sqrt{x}$，代入得 $${y1} = ${s1}k \\Rightarrow k = ${k}$。`,
        },
        {
          en: `When $x = ${x2}$, $y = ${k}\\sqrt{${x2}} = ${k}(${s2}) = ${y2}$.`,
          zh: `當 $x = ${x2}$ 時，$y = ${k} \\times ${s2} = ${y2}$。`,
        },
      ],
    };
  }

  // y varies directly as x^2
  const k = randInt(2, 6, rng);
  const x1 = randInt(2, 4, rng);
  const x2 = pick([3, 4, 5, 6].filter((v) => v !== x1), rng);
  const y1 = k * x1 * x1;
  const y2 = k * x2 * x2;
  const wrongLinear = Math.round((y1 * x2) / x1);

  return {
    id: `var-t2-sq-${k}-${x1}-${x2}`,
    templateId: 'var-t2-square-direct',
    seedKey: `var-t2-sq:${k}:${x1}:${x2}`,
    nodeId: 'variations',
    tier: 2,
    format,
    topicTag: { en: 'Variation with Square', zh: '與平方正變' },
    prompt: {
      en: `It is given that $y$ varies directly as $x^2$. When $x = ${x1}$, $y = ${y1}$. Find the value of $y$ when $x = ${x2}$.`,
      zh: `已知 $y$ 隨 $x^2$ 正變。當 $x = ${x1}$ 時，$y = ${y1}$。求當 $x = ${x2}$ 時 $y$ 的值。`,
    },
    inputPlaceholder: { en: `e.g. ${y2}`, zh: `例如 ${y2}` },
    options: buildMcOptions(
      `${y2}`,
      [
        { latex: `${wrongLinear}`, mistakeCode: 'VAR-02' },
        { latex: `${k * x2}`, mistakeCode: 'VAR-02' },
        { latex: `${k}`, mistakeCode: 'VAR-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${y2}`,
    canonicalLatex: `${y2}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [{ expr: `${wrongLinear}`, mistakeCode: 'VAR-02' }],
    defaultMistakeCode: 'VAR-02',
    conceptualNudge: {
      en: 'Set $y = kx^2$ (remembering to square BOTH the initial and new values of $x$!).',
      zh: '設 $y = kx^2$，代入原值與新值時均須取 $x$ 的平方！',
    },
    checkpointPrompt: {
      en: `From $${y1} = k(${x1})^2 = ${x1 * x1}k$, find $k = ${k}$, then evaluate $y = ${k}(${x2})^2$.`,
      zh: `由 $${y1} = ${x1 * x1}k$ 得 $k = ${k}$，再算 $y = ${k}(${x2})^2$。`,
    },
    workedSteps: [
      {
        en: `Let $y = kx^2$ ($k \\neq 0$). Substituting gives $${y1} = ${x1 * x1}k \\Rightarrow k = ${k}$.`,
        zh: `設 $y = kx^2$，代入得 $k = ${k}$。`,
      },
      {
        en: `When $x = ${x2}$, $y = ${k}(${x2})^2 = ${y2}$.`,
        zh: `當 $x = ${x2}$ 時，$y = ${k} \\times ${x2 * x2} = ${y2}$。`,
      },
    ],
  };
}

function tier3(format: QuestionFormat, rng: Rng): QuestionSpec {
  // Joint variation: z = k * x^2 / y
  const kBase = pick([2, 3, 4, 5] as const, rng);
  const y1 = pick([2, 3, 4] as const, rng);
  const y2 = pick([2, 3, 4, 5, 6].filter((v) => v !== y1), rng);
  // Make k divisible by y1 * y2 so z1 and z2 are clean integers
  const k = kBase * y1 * y2;
  const x1 = randInt(2, 4, rng);
  const x2 = pick([2, 3, 4, 5].filter((v) => v !== x1), rng);
  const z1 = (k * x1 * x1) / y1;
  const z2 = (k * x2 * x2) / y2;
  const wrongNoSquare = Math.round((z1 * y1 * x2) / (x1 * y2));
  const wrongFlipY = Math.round((z1 * x2 * x2 * y2) / (x1 * x1 * y1));

  return {
    id: `var-t3-jnt-${kBase}-${x1}-${y1}-${x2}-${y2}`,
    templateId: 'var-t3-joint',
    seedKey: `var-t3-jnt:${kBase}:${x1}:${y1}:${x2}:${y2}`,
    nodeId: 'variations',
    tier: 3,
    format,
    topicTag: { en: 'Joint Variation', zh: '聯變關係' },
    prompt: {
      en: `It is given that $z$ varies directly as $x^2$ and inversely as $y$. When $x = ${x1}$ and $y = ${y1}$, $z = ${z1}$. Find $z$ when $x = ${x2}$ and $y = ${y2}$.`,
      zh: `已知 $z$ 隨 $x^2$ 正變，且隨 $y$ 反變。當 $x = ${x1}$ 及 $y = ${y1}$ 時，$z = ${z1}$。求當 $x = ${x2}$ 及 $y = ${y2}$ 時 $z$ 的值。`,
    },
    inputPlaceholder: { en: `e.g. ${z2}`, zh: `例如 ${z2}` },
    options: buildMcOptions(
      `${z2}`,
      [
        { latex: `${wrongNoSquare !== z2 ? wrongNoSquare : z2 + 4}`, mistakeCode: 'VAR-02' },
        { latex: `${wrongFlipY !== z2 ? wrongFlipY : z2 + 8}`, mistakeCode: 'VAR-01' },
        { latex: `${k}`, mistakeCode: 'VAR-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${z2}`,
    canonicalLatex: `${z2}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [
      { expr: `${wrongNoSquare}`, mistakeCode: 'VAR-02' },
      { expr: `${wrongFlipY}`, mistakeCode: 'VAR-01' },
    ],
    defaultMistakeCode: 'VAR-01',
    conceptualNudge: {
      en: 'Put the direct variable ($x^2$) in the numerator and the inverse variable ($y$) in the denominator: $z = \\frac{kx^2}{y}$.',
      zh: '正變量 $x^2$ 放分子、反變量 $y$ 放分母，列出單一聯變式 $z = \\frac{kx^2}{y}$！',
    },
    checkpointPrompt: {
      en: `Solve for $k = \\frac{z_1 y_1}{x_1^2} = \\frac{${z1} \\times ${y1}}{${x1 * x1}} = ${k}$. Then substitute $x = ${x2}$ and $y = ${y2}$.`,
      zh: `求出 $k = \\frac{${z1} \\times ${y1}}{${x1}^2} = ${k}$，再代入 $x = ${x2}, y = ${y2}$ 計算 $z$。`,
    },
    workedSteps: [
      {
        en: `Let $z = \\frac{kx^2}{y}$ ($k \\neq 0$). Substituting gives $${z1} = \\frac{k(${x1})^2}{${y1}} \\Rightarrow k = ${k}$.`,
        zh: `設 $z = \\frac{kx^2}{y}$，代入第一組數據求得 $k = ${k}$。`,
      },
      {
        en: `When $x = ${x2}$ and $y = ${y2}$, $z = \\frac{${k}(${x2})^2}{${y2}} = ${z2}$.`,
        zh: `當 $x = ${x2}, y = ${y2}$ 時，$z = \\frac{${k}(${x2})^2}{${y2}} = ${z2}$。`,
      },
    ],
  };
}

function tier4(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // HKDSE Paper 2 Classic: Percentage change in joint variation z = kx/y
    const combos: Array<{ incX: number; decY: number; ansPct: number }> = [
      { incX: 20, decY: 20, ansPct: 50 },
      { incX: 50, decY: 25, ansPct: 100 },
      { incX: 20, decY: 25, ansPct: 60 },
      { incX: 8, decY: 10, ansPct: 20 },
      { incX: 35, decY: 10, ansPct: 50 },
      { incX: 4, decY: 20, ansPct: 30 },
      { incX: 44, decY: 20, ansPct: 80 },
      { incX: 25, decY: 50, ansPct: 150 },
    ];
    const { incX, decY, ansPct } = pick(combos, rng);
    const wrongAdd = incX + decY;
    const wrongSub = Math.abs(incX - decY) || 10;
    const wrongMul = Math.round(((1 + incX / 100) * (1 - decY / 100) - 1) * 100);

    return {
      id: `var-t4-pct-${incX}-${decY}`,
      templateId: 'var-t4-variation-percent',
      seedKey: `var-t4-pct:${incX}:${decY}`,
      nodeId: 'variations',
      tier: 4,
      format,
      topicTag: { en: 'HKDSE Variation Percentage Change', zh: 'HKDSE 聯變百分變化' },
      prompt: {
        en: `It is given that $z$ varies directly as $x$ and inversely as $y$. If $x$ increases by $${incX}\\%$ and $y$ decreases by $${decY}\\%$, find the **percentage increase** in $z$ (e.g. \`50%\`).`,
        zh: `已知 $z$ 隨 $x$ 正變且隨 $y$ 反變。若 $x$ 增加 $${incX}\\%$ 而 $y$ 減少 $${decY}\\%$，求 $z$ 的**百分增加**（例如 \`50%\`）。`,
      },
      inputPlaceholder: { en: `e.g. ${ansPct}%`, zh: `例如 ${ansPct}%` },
      options: buildMcOptions(
        `${ansPct}\\%`,
        [
          { latex: `${wrongAdd}\\%`, mistakeCode: 'VAR-05' },
          { latex: `${wrongSub}\\%`, mistakeCode: 'VAR-05' },
          { latex: `${Math.abs(wrongMul) !== ansPct && Math.abs(wrongMul) > 0 ? Math.abs(wrongMul) : ansPct + 20}\\%`, mistakeCode: 'VAR-01' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${ansPct}%`,
      canonicalLatex: `${ansPct}\\%`,
      requiredForm: 'percentage',
      wrongPatterns: [
        { expr: `${wrongAdd}`, mistakeCode: 'VAR-05' },
        { expr: `${wrongSub}`, mistakeCode: 'VAR-05' },
      ],
      defaultMistakeCode: 'VAR-05',
      conceptualNudge: {
        en: `Replace $x$ with ${(1 + incX / 100).toFixed(2)}x and $y$ with ${(1 - decY / 100).toFixed(2)}y inside $z = \\frac{kx}{y}$—never add percentages directly!`,
        zh: `把新變數 $x_{\\text{新}} = ${(1 + incX / 100).toFixed(2)}x$ 與 $y_{\\text{新}} = ${(1 - decY / 100).toFixed(2)}y$ 代入 $z = \\frac{kx}{y}$，切勿直接把百分率相加減！`,
      },
      checkpointPrompt: {
        en: `New ratio $= \\frac{${(1 + incX / 100).toFixed(2)}}{${(1 - decY / 100).toFixed(2)}} = ${(1 + ansPct / 100).toFixed(2)}$. Subtract $1$ and multiply by $100\\%$.`,
        zh: `新舊比例為 $\\frac{${(1 + incX / 100).toFixed(2)}}{${(1 - decY / 100).toFixed(2)}} = ${(1 + ansPct / 100).toFixed(2)}$，減 $1$ 再乘 $100\\%$ 即為百分增加。`,
      },
      workedSteps: [
        {
          en: `Let $z = \\frac{kx}{y}$. New $z' = \\frac{k(${(1 + incX / 100).toFixed(2)}x)}{${(1 - decY / 100).toFixed(2)}y} = ${(1 + ansPct / 100).toFixed(2)}z$.`,
          zh: `設 $z = \\frac{kx}{y}$，則新值 $z' = \\frac{${(1 + incX / 100).toFixed(2)}}{${(1 - decY / 100).toFixed(2)}}z = ${(1 + ansPct / 100).toFixed(2)}z$。`,
        },
        {
          en: `Percentage increase $= (${(1 + ansPct / 100).toFixed(2)} - 1) \\times 100\\% = ${ansPct}\\%$.`,
          zh: `百分增加 $= ${ansPct}\\%$。`,
        },
      ],
    };
  }

  // Variant 1: Linear Partial Variation y = k1 + k2 x
  const k1 = pick([-8, -5, -4, 3, 5, 6, 8, 10] as const, rng);
  const k2 = pick([-4, -3, 2, 3, 4, 5, 6] as const, rng);
  const x1 = randInt(1, 3, rng);
  const x2 = x1 + randInt(2, 4, rng);
  const x3 = x2 + randInt(2, 4, rng);
  const y1 = k1 + k2 * x1;
  const y2 = k1 + k2 * x2;
  const y3 = k1 + k2 * x3;
  const wrongSingleConst = Math.round((y1 * (1 + x3)) / (1 + x1));

  return {
    id: `var-t4-part1-${k1}-${k2}-${x1}-${x2}-${x3}`,
    templateId: 'var-t4-linear-partial',
    seedKey: `var-t4-part1:${k1}:${k2}:${x1}:${x2}:${x3}`,
    nodeId: 'variations',
    tier: 4,
    format,
    topicTag: { en: 'Partial Variation (Linear)', zh: '基礎部分變' },
    prompt: {
      en: `It is given that $y$ is partly constant and partly varies directly as $x$. When $x = ${x1}$, $y = ${y1}$; when $x = ${x2}$, $y = ${y2}$. Find $y$ when $x = ${x3}$.`,
      zh: `已知 $y$ 為兩部分之和，一部分為常數，而另一部分隨 $x$ 正變。當 $x = ${x1}$ 時，$y = ${y1}$；當 $x = ${x2}$ 時，$y = ${y2}$。求當 $x = ${x3}$ 時 $y$ 的值。`,
    },
    inputPlaceholder: { en: `e.g. ${y3}`, zh: `例如 ${y3}` },
    options: buildMcOptions(
      `${y3}`,
      [
        { latex: `${wrongSingleConst !== y3 ? wrongSingleConst : y3 + 4}`, mistakeCode: 'VAR-04' },
        { latex: `${k2 * x3}`, mistakeCode: 'VAR-04' },
        { latex: `${y3 + k1}`, mistakeCode: 'VAR-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${y3}`,
    canonicalLatex: `${y3}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [{ expr: `${k2 * x3}`, mistakeCode: 'VAR-04' }],
    defaultMistakeCode: 'VAR-04',
    conceptualNudge: {
      en: 'Use TWO independent non-zero constants: $y = k_1 + k_2 x$. Substitute both given pairs to form simultaneous equations.',
      zh: '必須設兩個獨立非零常數：$y = k_1 + k_2 x$！代入兩組數據解聯立方程求 $k_1$ 及 $k_2$。',
    },
    checkpointPrompt: {
      en: `Subtracting $k_1 + ${x1}k_2 = ${y1}$ from $k_1 + ${x2}k_2 = ${y2}$ gives $${x2 - x1}k_2 = ${y2 - y1} \\Rightarrow k_2 = ${k2}$ and $k_1 = ${k1}$.`,
      zh: `兩式相減得 $k_2 = ${k2}$ 及 $k_1 = ${k1}$，即 $y = ${k1} ${k2 >= 0 ? '+' : '-'} ${Math.abs(k2)}x$，再代入 $x = ${x3}$。`,
    },
    workedSteps: [
      {
        en: `Let $y = k_1 + k_2 x$ ($k_1, k_2 \\neq 0$). We have $k_1 + ${x1}k_2 = ${y1}$ and $k_1 + ${x2}k_2 = ${y2}$.`,
        zh: `設 $y = k_1 + k_2 x$（$k_1, k_2$ 為非零常數），代入兩組數據列聯立方程。`,
      },
      {
        en: `Solving gives $k_2 = ${k2}$ and $k_1 = ${k1}$.`,
        zh: `解聯立方程得 $k_1 = ${k1}, k_2 = ${k2}$。`,
      },
      {
        en: `When $x = ${x3}$, $y = ${k1} + (${k2})(${x3}) = ${y3}$.`,
        zh: `當 $x = ${x3}$ 時，$y = ${y3}$。`,
      },
    ],
  };
}

function tier5(format: QuestionFormat, rng: Rng): QuestionSpec {
  // HKDSE Paper 1 Classic Partial Variation: f(x) = k1 x + k2 x^2 (or k1 + k2 x^2)
  const useConstantPlusSq = randInt(0, 1, rng) === 0;
  const k1 = pick([-6, -4, -3, 2, 3, 4, 5, 6] as const, rng);
  const k2 = pick([-3, -2, 2, 3, 4] as const, rng);
  const x1 = randInt(1, 2, rng);
  const x2 = x1 + randInt(2, 3, rng);
  const x3 = x2 + randInt(1, 2, rng);

  if (useConstantPlusSq) {
    const f = (x: number) => k1 + k2 * x * x;
    const y1 = f(x1);
    const y2 = f(x2);
    const y3 = f(x3);

    return {
      id: `var-t5-p2a-${k1}-${k2}-${x1}-${x2}-${x3}`,
      templateId: 'var-t5-partial-const-sq',
      seedKey: `var-t5-p2a:${k1}:${k2}:${x1}:${x2}:${x3}`,
      nodeId: 'variations',
      tier: 5,
      format,
      topicTag: { en: 'HKDSE Paper 1 · Partial Variation', zh: 'HKDSE 卷一・二次部分變' },
      prompt: {
        en: `It is given that $f(x)$ is the sum of two parts: one part is a constant and the other part varies as $x^2$. Suppose $f(${x1}) = ${y1}$ and $f(${x2}) = ${y2}$. Find $f(${x3})$.`,
        zh: `已知 $f(x)$ 為兩部分之和，一部分為常數，而另一部分隨 $x^2$ 正變。若 $f(${x1}) = ${y1}$ 及 $f(${x2}) = ${y2}$，求 $f(${x3})$ 的值。`,
      },
      inputPlaceholder: { en: `e.g. ${y3}`, zh: `例如 ${y3}` },
      options: buildMcOptions(
        `${y3}`,
        [
          { latex: `${k1 + k2 * x3}`, mistakeCode: 'VAR-02' },
          { latex: `${k2 * x3 * x3}`, mistakeCode: 'VAR-04' },
          { latex: `${y3 + k1}`, mistakeCode: 'VAR-03' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${y3}`,
      canonicalLatex: `${y3}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [
        { expr: `${k1 + k2 * x3}`, mistakeCode: 'VAR-02' },
        { expr: `${k2 * x3 * x3}`, mistakeCode: 'VAR-04' },
      ],
      defaultMistakeCode: 'VAR-04',
      conceptualNudge: {
        en: 'Write $f(x) = k_1 + k_2 x^2$ with TWO independent non-zero constants, then eliminate $k_1$ by subtracting the two equations.',
        zh: '設 $f(x) = k_1 + k_2 x^2$（$k_1, k_2 \\neq 0$），代入兩組條件後兩式相減即可先消去 $k_1$！',
      },
      checkpointPrompt: {
        en: `We have $k_1 + ${x1 * x1}k_2 = ${y1}$ and $k_1 + ${x2 * x2}k_2 = ${y2}$. Subtracting gives $${x2 * x2 - x1 * x1}k_2 = ${y2 - y1} \\Rightarrow k_2 = ${k2}, k_1 = ${k1}$.`,
        zh: `兩式相減得 $${x2 * x2 - x1 * x1}k_2 = ${y2 - y1} \\Rightarrow k_2 = ${k2}, k_1 = ${k1}$，最後代入 $x = ${x3}$ 即可。`,
      },
      workedSteps: [
        {
          en: `Let $f(x) = k_1 + k_2 x^2$ ($k_1, k_2 \\neq 0$).`,
          zh: `設 $f(x) = k_1 + k_2 x^2$（$k_1, k_2$ 為非零常數）。`,
        },
        {
          en: `From $k_1 + ${x1 * x1}k_2 = ${y1}$ and $k_1 + ${x2 * x2}k_2 = ${y2}$, we solve $k_2 = ${k2}$ and $k_1 = ${k1}$.`,
          zh: `解聯立方程得 $k_1 = ${k1}$ 及 $k_2 = ${k2}$。`,
        },
        {
          en: `$f(${x3}) = ${k1} + (${k2})(${x3})^2 = ${y3}$.`,
          zh: `因此 $f(${x3}) = ${k1} + (${k2})(${x3})^2 = ${y3}$。`,
        },
      ],
    };
  }

  // f(x) = k1 x + k2 x^2
  const f = (x: number) => k1 * x + k2 * x * x;
  const y1 = f(x1);
  const y2 = f(x2);
  const y3 = f(x3);

  return {
    id: `var-t5-p2b-${k1}-${k2}-${x1}-${x2}-${x3}`,
    templateId: 'var-t5-partial-x-sq',
    seedKey: `var-t5-p2b:${k1}:${k2}:${x1}:${x2}:${x3}`,
    nodeId: 'variations',
    tier: 5,
    format,
    topicTag: { en: 'HKDSE Paper 1 · Partial Variation', zh: 'HKDSE 卷一・一次與二次部分變' },
    prompt: {
      en: `It is given that $f(x)$ is the sum of two parts: one part varies as $x$ and the other part varies as $x^2$. Suppose $f(${x1}) = ${y1}$ and $f(${x2}) = ${y2}$. Find $f(${x3})$.`,
      zh: `已知 $f(x)$ 為兩部分之和，一部分隨 $x$ 正變，而另一部分隨 $x^2$ 正變。若 $f(${x1}) = ${y1}$ 及 $f(${x2}) = ${y2}$，求 $f(${x3})$ 的值。`,
    },
    inputPlaceholder: { en: `e.g. ${y3}`, zh: `例如 ${y3}` },
    options: buildMcOptions(
      `${y3}`,
      [
        { latex: `${k1 * x3 + k2 * x3}`, mistakeCode: 'VAR-02' },
        { latex: `${(k1 + k2) * x3 * x3}`, mistakeCode: 'VAR-04' },
        { latex: `${y3 - k1}`, mistakeCode: 'VAR-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${y3}`,
    canonicalLatex: `${y3}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [{ expr: `${k1 * x3 + k2 * x3}`, mistakeCode: 'VAR-02' }],
    defaultMistakeCode: 'VAR-04',
    conceptualNudge: {
      en: 'Set $f(x) = k_1 x + k_2 x^2$ ($k_1, k_2 \\neq 0$). Substitute $x = ' + x1 + '$ and $x = ' + x2 + '$, then divide each equation by $x$ to simplify solving!',
      zh: `設 $f(x) = k_1 x + k_2 x^2$（$k_1, k_2 \\neq 0$），代入兩組數據後各自除以 $x$ 可快速化簡聯立方程！`,
    },
    checkpointPrompt: {
      en: `Dividing by $x$ gives $k_1 + ${x1}k_2 = ${y1 / x1}$ and $k_1 + ${x2}k_2 = ${y2 / x2}$. Solving yields $k_2 = ${k2}, k_1 = ${k1}$.`,
      zh: `化簡後得 $k_1 + ${x1}k_2 = ${y1 / x1}$ 及 $k_1 + ${x2}k_2 = ${y2 / x2}$，解得 $k_1 = ${k1}, k_2 = ${k2}$。`,
    },
    workedSteps: [
      {
        en: `Let $f(x) = k_1 x + k_2 x^2$ ($k_1, k_2 \\neq 0$).`,
        zh: `設 $f(x) = k_1 x + k_2 x^2$（$k_1, k_2$ 為非零常數）。`,
      },
      {
        en: `Substituting gives $k_1 + ${x1}k_2 = ${y1 / x1}$ and $k_1 + ${x2}k_2 = ${y2 / x2}$, hence $k_2 = ${k2}$ and $k_1 = ${k1}$.`,
        zh: `解聯立方程得 $k_1 = ${k1}$ 及 $k_2 = ${k2}$。`,
      },
      {
        en: `$f(${x3}) = (${k1})(${x3}) + (${k2})(${x3})^2 = ${y3}$.`,
        zh: `因此 $f(${x3}) = (${k1})(${x3}) + (${k2})(${x3})^2 = ${y3}$。`,
      },
    ],
  };
}

export function generateVariationsQuestion(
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
