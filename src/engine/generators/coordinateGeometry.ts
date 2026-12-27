import type { QuestionFormat, QuestionSpec, StatementItem, Tier } from '../../types';
import {
  buildMcOptions,
  formatFractionLatex,
  gcd,
  pick,
  randInt,
  simplifyFraction,
  type Rng,
} from '../mathUtils';

/**
 * Formats a clean general-form linear equation Ax + By + C = 0 in LaTeX
 * with reduced integer coefficients and positive leading term.
 */
function formatLineGeneral(A: number, B: number, C: number): string {
  const g = gcd(gcd(Math.abs(A), Math.abs(B)), Math.abs(C)) || 1;
  let a = A / g;
  let b = B / g;
  let c = C / g;
  if (a < 0 || (a === 0 && b < 0)) {
    a = -a;
    b = -b;
    c = -c;
  }

  const parts: string[] = [];
  if (a !== 0) {
    parts.push(a === 1 ? 'x' : `${a}x`);
  }
  if (b !== 0) {
    const absB = Math.abs(b);
    const termB = absB === 1 ? 'y' : `${absB}y`;
    if (parts.length === 0) parts.push(b < 0 ? `-${termB}` : termB);
    else parts.push(b < 0 ? ` - ${termB}` : ` + ${termB}`);
  }
  if (c !== 0) {
    const absC = Math.abs(c);
    if (parts.length === 0) parts.push(`${c}`);
    else parts.push(c < 0 ? ` - ${absC}` : ` + ${absC}`);
  }
  return `${parts.join('')} = 0`;
}

function tier1(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 2, rng);

  if (variant === 0) {
    // Slope between two points A(x1, y1) and B(x2, y2)
    const x1 = randInt(-5, 4, rng);
    const y1 = randInt(-5, 5, rng);
    const dx = pick([-6, -4, -3, -2, 2, 3, 4, 6] as const, rng);
    const dy = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6].filter((v) => Math.abs(v) !== Math.abs(dx)), rng);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    const [sn, sd] = simplifyFraction(dy, dx);
    const correctLatex = formatFractionLatex(dy, dx);
    const wrongInverted = formatFractionLatex(dx, dy);
    const wrongNeg = formatFractionLatex(-dy, dx);
    const wrongSum = formatFractionLatex(y1 + y2 !== 0 ? y1 + y2 : dy + 2, x1 + x2 !== 0 ? x1 + x2 : dx + 1);

    return {
      id: `coo-t1-slope-${x1}-${y1}-${x2}-${y2}`,
      templateId: 'coo-t1-slope',
      seedKey: `coo-t1-slope:${x1}:${y1}:${x2}:${y2}`,
      nodeId: 'coordinate_geometry',
      tier: 1,
      format,
      topicTag: { en: 'Slope of a Straight Line', zh: '直線斜率' },
      prompt: {
        en: `Find the **slope** of the straight line passing through $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$.`,
        zh: `求通過 $A(${x1}, ${y1})$ 及 $B(${x2}, ${y2})$ 兩點的直線之**斜率**。`,
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: wrongInverted, mistakeCode: 'COO-01' },
          { latex: wrongNeg, mistakeCode: 'COO-01' },
          { latex: wrongSum, mistakeCode: 'COO-04' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: sd === 1 ? `${sn}` : `${sn}/${sd}`,
      canonicalLatex: correctLatex,
      requiredForm: 'simplified_numeric',
      defaultMistakeCode: 'COO-01',
      conceptualNudge: {
        en: 'Use $m = \\frac{y_2 - y_1}{x_2 - x_1}$ (**rise over run**). Make sure both subtractions start from the same point!',
        zh: '使用斜率公式 $m = \\frac{y_2 - y_1}{x_2 - x_1}$（$y$ 差在分子、$x$ 差在分母），並確保分子分母由同一點開始相減！',
      },
      checkpointPrompt: {
        en: `Compute $\\frac{(${y2}) - (${y1})}{(${x2}) - (${x1})} = \\frac{${dy}}{${dx}}$ and reduce to simplest fraction.`,
        zh: `計算 $\\frac{(${y2}) - (${y1})}{(${x2}) - (${x1})} = \\frac{${dy}}{${dx}}$，再約簡成最簡分數。`,
      },
      workedSteps: [
        {
          en: `Substitute $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$ into $m = \\frac{y_2 - y_1}{x_2 - x_1}$.`,
          zh: `代入斜率公式 $m = \\frac{y_2 - y_1}{x_2 - x_1}$。`,
        },
        {
          en: `$m = \\dfrac{${y2} - (${y1})}{${x2} - (${x1})} = \\dfrac{${dy}}{${dx}} = ${correctLatex}$.`,
          zh: `化簡得 $m = \\dfrac{${dy}}{${dx}} = ${correctLatex}$。`,
        },
      ],
    };
  }

  if (variant === 1) {
    // Midpoint of AB (even sums so integer coordinates!)
    const x1 = randInt(-6, 6, rng);
    const y1 = randInt(-6, 6, rng);
    const dx = pick([-8, -6, -4, -2, 2, 4, 6, 8] as const, rng);
    const dy = pick([-8, -6, -4, -2, 2, 4, 6, 8].filter((v) => v !== dx), rng);
    const x2 = x1 + dx;
    const y2 = y1 + dy;
    const mx = (x1 + x2) / 2;
    const my = (y1 + y2) / 2;
    const correctLatex = `(${mx}, ${my})`;

    return {
      id: `coo-t1-mid-${x1}-${y1}-${x2}-${y2}`,
      templateId: 'coo-t1-midpoint',
      seedKey: `coo-t1-mid:${x1}:${y1}:${x2}:${y2}`,
      nodeId: 'coordinate_geometry',
      tier: 1,
      format,
      topicTag: { en: 'Midpoint Formula', zh: '中點公式' },
      prompt: {
        en: `Find the coordinates of the **mid-point** of the line segment joining $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$.`,
        zh: `求連接 $A(${x1}, ${y1})$ 及 $B(${x2}, ${y2})$ 的線段之**中點坐標**。`,
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `(${(x2 - x1) / 2}, ${(y2 - y1) / 2})`, mistakeCode: 'COO-04' },
          { latex: `(${x1 + x2}, ${y1 + y2})`, mistakeCode: 'COO-04' },
          { latex: `(${my}, ${mx})`, mistakeCode: 'COO-04' },
        ],
        rng
      ),
      answerType: 'coordinate',
      canonicalAnswer: `(${mx}, ${my})`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'COO-04',
      conceptualNudge: {
        en: 'The mid-point is the **average** of the two endpoints: add the $x$-coordinates and divide by $2$, then add the $y$-coordinates and divide by $2$.',
        zh: '中點即兩端點坐標的**平均數**：把兩點的 $x$ 坐標相加除以 $2$，再把 $y$ 坐標相加除以 $2$。',
      },
      checkpointPrompt: {
        en: `Compute $\\left(\\frac{${x1} + (${x2})}{2},\\; \\frac{${y1} + (${y2})}{2}\\right)$.`,
        zh: `計算 $\\left(\\frac{${x1} + (${x2})}{2},\\; \\frac{${y1} + (${y2})}{2}\\right)$。`,
      },
      workedSteps: [
        {
          en: `Mid-point $= \\left(\\dfrac{x_1 + x_2}{2},\\; \\dfrac{y_1 + y_2}{2}\\right) = \\left(\\dfrac{${x1} + (${x2})}{2},\\; \\dfrac{${y1} + (${y2})}{2}\\right)$.`,
          zh: `代入中點公式：$\\left(\\dfrac{${x1} + (${x2})}{2},\\; \\dfrac{${y1} + (${y2})}{2}\\right)$。`,
        },
        {
          en: `Therefore the mid-point is $${correctLatex}$.`,
          zh: `化簡得中點坐標為 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 2: Exact integer distance using Pythagorean triples (great for Casio fx-50FH II Pol() check!)
  const triples: Array<[number, number, number]> = [
    [3, 4, 5],
    [4, 3, 5],
    [6, 8, 10],
    [8, 6, 10],
    [5, 12, 13],
    [12, 5, 13],
    [8, 15, 17],
    [9, 12, 15],
  ];
  const [absDx, absDy, dist] = pick(triples, rng);
  const sx = pick([-1, 1] as const, rng);
  const sy = pick([-1, 1] as const, rng);
  const x1 = randInt(-4, 4, rng);
  const y1 = randInt(-4, 4, rng);
  const x2 = x1 + sx * absDx;
  const y2 = y1 + sy * absDy;

  return {
    id: `coo-t1-dist-${x1}-${y1}-${x2}-${y2}`,
    templateId: 'coo-t1-distance',
    seedKey: `coo-t1-dist:${x1}:${y1}:${x2}:${y2}`,
    nodeId: 'coordinate_geometry',
    tier: 1,
    format,
    topicTag: { en: 'Distance Formula', zh: '兩點距離公式' },
    prompt: {
      en: `Find the **distance** between $P(${x1}, ${y1})$ and $Q(${x2}, ${y2})$.`,
      zh: `求 $P(${x1}, ${y1})$ 與 $Q(${x2}, ${y2})$ 兩點之間的**距離**。`,
    },
    options: buildMcOptions(
      `${dist}`,
      [
        { latex: `${absDx + absDy}`, mistakeCode: 'COO-04' },
        { latex: `${dist * dist}`, mistakeCode: 'COO-04' },
        { latex: `${Math.abs(absDx - absDy) || dist + 2}`, mistakeCode: 'COO-04' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${dist}`,
    canonicalLatex: `${dist}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'COO-04',
    conceptualNudge: {
      en: 'Use $PQ = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$ (remember to take the square root!). Tip: on Casio fx-50FH II, `Pol(Δx, Δy)` gives $PQ$ immediately.',
      zh: '套用距離公式 $PQ = \\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$（切勿忘記開方！亦可用 Casio fx-50FH II 按 `Pol(Δx, Δy)` 驗算）。',
    },
    checkpointPrompt: {
      en: `$\\Delta x = ${sx * absDx}$ and $\\Delta y = ${sy * absDy}$, so $PQ = \\sqrt{${absDx * absDx} + ${absDy * absDy}} = \\sqrt{${dist * dist}}$.`,
      zh: `$\\Delta x = ${sx * absDx}$、$\\Delta y = ${sy * absDy}$，故 $PQ = \\sqrt{${absDx * absDx} + ${absDy * absDy}} = \\sqrt{${dist * dist}}$。`,
    },
    workedSteps: [
      {
        en: `$PQ = \\sqrt{(${x2} - (${x1}))^2 + (${y2} - (${y1}))^2} = \\sqrt{(${sx * absDx})^2 + (${sy * absDy})^2}$.`,
        zh: `代入距離公式：$PQ = \\sqrt{(${sx * absDx})^2 + (${sy * absDy})^2}$。`,
      },
      {
        en: `$PQ = \\sqrt{${absDx * absDx} + ${absDy * absDy}} = \\sqrt{${dist * dist}} = ${dist}$.`,
        zh: `化簡得 $PQ = \\sqrt{${dist * dist}} = ${dist}$。`,
      },
    ],
  };
}

function tier2(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // General form Ax + By + C = 0 -> read slope, x-intercept, or y-intercept
    const A = pick([2, 3, 4, 5, 6] as const, rng);
    const B = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5].filter((v) => Math.abs(v) !== A), rng);
    const askType = pick(['slope', 'x_int', 'y_int'] as const, rng);
    const mult = pick([-3, -2, -1, 1, 2, 3] as const, rng);
    const C =
      askType === 'x_int'
        ? A * mult
        : askType === 'y_int'
          ? B * mult
          : pick([-12, -9, -6, 6, 8, 12] as const, rng);
    const eqLatex = formatLineGeneral(A, B, C);

    if (askType === 'slope') {
      const [sn, sd] = simplifyFraction(-A, B);
      const correctLatex = formatFractionLatex(-A, B);
      return {
        id: `coo-t2-genm-${A}-${B}-${C}`,
        templateId: 'coo-t2-general-slope-int',
        seedKey: `coo-t2-genm:${A}:${B}:${C}`,
        nodeId: 'coordinate_geometry',
        tier: 2,
        format,
        topicTag: { en: 'General Form: Slope', zh: '直線一般式：求斜率' },
        prompt: {
          en: `Find the **slope** of the straight line $${eqLatex}$.`,
          zh: `求直線 $${eqLatex}$ 的**斜率**。`,
        },
        options: buildMcOptions(
          correctLatex,
          [
            { latex: formatFractionLatex(A, B), mistakeCode: 'COO-02' },
            { latex: formatFractionLatex(-B, A), mistakeCode: 'COO-01' },
            { latex: formatFractionLatex(-C, B), mistakeCode: 'COO-02' },
          ],
          rng
        ),
        answerType: 'numeric',
        canonicalAnswer: sd === 1 ? `${sn}` : `${sn}/${sd}`,
        canonicalLatex: correctLatex,
        requiredForm: 'simplified_numeric',
        defaultMistakeCode: 'COO-02',
        conceptualNudge: {
          en: 'Rewrite $Ax + By + C = 0$ in slope-intercept form $y = mx + c$, or apply $m = -\\frac{A}{B}$—watch the minus sign!',
          zh: '把 $Ax + By + C = 0$ 化為 $y = mx + c$，或緊記斜率公式 $m = -\\frac{A}{B}$（別漏負號！）。',
        },
        checkpointPrompt: {
          en: `With $A = ${A}$ and $B = ${B}$, compute $m = -\\frac{${A}}{${B}}$.`,
          zh: `這裡 $A = ${A}$、$B = ${B}$，代入 $m = -\\frac{${A}}{${B}}$ 並約簡。`,
        },
        workedSteps: [
          {
            en: `From $Ax + By + C = 0$, the slope is $m = -\\dfrac{A}{B} = -\\dfrac{${A}}{${B}}$.`,
            zh: `由一般式得斜率 $m = -\\dfrac{A}{B} = -\\dfrac{${A}}{${B}}$。`,
          },
          {
            en: `Simplifying gives $m = ${correctLatex}$.`,
            zh: `約簡得斜率為 $${correctLatex}$。`,
          },
        ],
      };
    }

    const isXInt = askType === 'x_int';
    const ansVal = isXInt ? -C / A : -C / B;
    const wrongSign = -ansVal;
    const wrongOther = isXInt ? formatFractionLatex(-C, B) : formatFractionLatex(-C, A);
    const wrongSlope = formatFractionLatex(-A, B);

    return {
      id: `coo-t2-genint-${askType}-${A}-${B}-${C}`,
      templateId: 'coo-t2-general-slope-int',
      seedKey: `coo-t2-genint:${askType}:${A}:${B}:${C}`,
      nodeId: 'coordinate_geometry',
      tier: 2,
      format,
      topicTag: {
        en: isXInt ? 'General Form: x-Intercept' : 'General Form: y-Intercept',
        zh: isXInt ? '直線一般式：求 x 截距' : '直線一般式：求 y 截距',
      },
      prompt: {
        en: `Find the **$${isXInt ? 'x' : 'y'}$-intercept** of the straight line $${eqLatex}$.`,
        zh: `求直線 $${eqLatex}$ 的 **$${isXInt ? 'x' : 'y'}$ 截距**。`,
      },
      options: buildMcOptions(
        `${ansVal}`,
        [
          { latex: `${wrongSign}`, mistakeCode: 'COO-02' },
          { latex: wrongOther, mistakeCode: 'COO-05' },
          { latex: wrongSlope, mistakeCode: 'COO-02' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${ansVal}`,
      canonicalLatex: `${ansVal}`,
      requiredForm: 'simplified_numeric',
      defaultMistakeCode: 'COO-02',
      conceptualNudge: {
        en: isXInt
          ? 'To find the $x$-intercept, substitute **$y = 0$** into the equation and solve for $x$!'
          : 'To find the $y$-intercept, substitute **$x = 0$** into the equation and solve for $y$!',
        zh: isXInt
          ? '求 $x$ 截距只需代入 **$y = 0$** 解出 $x$ 即可！'
          : '求 $y$ 截距只需代入 **$x = 0$** 解出 $y$ 即可！',
      },
      checkpointPrompt: {
        en: isXInt
          ? `Setting $y = 0$ gives $${A}x ${C >= 0 ? `+ ${C}` : `- ${Math.abs(C)}`} = 0 \\Rightarrow x = -\\frac{${C}}{${A}}$.`
          : `Setting $x = 0$ gives $${B}y ${C >= 0 ? `+ ${C}` : `- ${Math.abs(C)}`} = 0 \\Rightarrow y = -\\frac{${C}}{${B}}$.`,
        zh: isXInt
          ? `代 $y = 0$ 得 $${A}x ${C >= 0 ? `+ ${C}` : `- ${Math.abs(C)}`} = 0$，解得 $x = ${ansVal}$。`
          : `代 $x = 0$ 得 $${B}y ${C >= 0 ? `+ ${C}` : `- ${Math.abs(C)}`} = 0$，解得 $y = ${ansVal}$。`,
      },
      workedSteps: [
        {
          en: isXInt
            ? `Substitute $y = 0$: $${A}x ${C >= 0 ? `+ ${C}` : `- ${Math.abs(C)}`} = 0$.`
            : `Substitute $x = 0$: $${B}y ${C >= 0 ? `+ ${C}` : `- ${Math.abs(C)}`} = 0$.`,
          zh: isXInt
            ? `設 $y = 0$：$${A}x ${C >= 0 ? `+ ${C}` : `- ${Math.abs(C)}`} = 0$。`
            : `設 $x = 0$：$${B}y ${C >= 0 ? `+ ${C}` : `- ${Math.abs(C)}`} = 0$。`,
        },
        {
          en: `Therefore the $${isXInt ? 'x' : 'y'}$-intercept is $${ansVal}$.`,
          zh: `解得 $${isXInt ? 'x' : 'y'}$ 截距為 $${ansVal}$。`,
        },
      ],
    };
  }

  // Variant 1: Parallel / Perpendicular condition to find unknown constant k
  const isPerp = randInt(0, 1, rng) === 0;
  const a1 = pick([2, 3, 4, 6] as const, rng);
  const b1 = pick([-6, -4, -3, -2, 2, 3, 4, 6].filter((v) => Math.abs(v) !== a1), rng);
  const b2 = pick([-6, -4, -3, -2, 2, 3, 4, 6].filter((v) => v !== b1), rng);
  // Perpendicular: (-a1/b1)*(-k/b2) = -1 => a1*k = -b1*b2
  // Parallel: -a1/b1 = -k/b2 => k = a1*b2/b1
  // Guarantee clean integer k!
  const k = isPerp ? -b1 : a1;
  const scaledB2 = isPerp ? a1 : b1;
  const mult = pick([1, 2] as const, rng);
  const finalB2 = scaledB2 * (b2 > 0 ? mult : -mult);
  const finalK = k * (b2 > 0 ? mult : -mult);
  const c1 = randInt(1, 9, rng);
  const c2 = randInt(1, 9, rng);
  const l1Latex = formatLineGeneral(a1, b1, -c1);
  const l2Latex = `kx ${finalB2 >= 0 ? `+ ${finalB2}y` : `- ${Math.abs(finalB2)}y`} + ${c2} = 0`;

  const wrongFlip = -finalK;
  const wrongParallelOrPerp = isPerp
    ? formatFractionLatex(a1 * finalB2, b1)
    : formatFractionLatex(-b1 * finalB2, a1);

  return {
    id: `coo-t2-rel-${isPerp ? 'perp' : 'par'}-${a1}-${b1}-${finalB2}`,
    templateId: 'coo-t2-perp-parallel-k',
    seedKey: `coo-t2-rel:${isPerp}:${a1}:${b1}:${finalB2}`,
    nodeId: 'coordinate_geometry',
    tier: 2,
    format,
    topicTag: {
      en: isPerp ? 'HKDSE Paper 2 · Perpendicular Lines' : 'HKDSE Paper 2 · Parallel Lines',
      zh: isPerp ? 'HKDSE 卷二・垂直直線條件' : 'HKDSE 卷二・平行直線條件',
    },
    prompt: {
      en: `The straight lines $L_1: ${l1Latex}$ and $L_2: ${l2Latex}$ are **${isPerp ? 'perpendicular' : 'parallel'}** to each other. Find the value of $k$.`,
      zh: `若直線 $L_1: ${l1Latex}$ 與 $L_2: ${l2Latex}$ 互相**${isPerp ? '垂直' : '平行'}**，求常數 $k$ 的值。`,
    },
    options: buildMcOptions(
      `${finalK}`,
      [
        { latex: `${wrongFlip}`, mistakeCode: 'COO-03' },
        { latex: wrongParallelOrPerp, mistakeCode: 'COO-03' },
        { latex: `${finalK + (finalK > 0 ? 2 : -2)}`, mistakeCode: 'COO-02' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${finalK}`,
    canonicalLatex: `${finalK}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'COO-03',
    conceptualNudge: {
      en: isPerp
        ? 'Find $m_1 = -\\frac{A_1}{B_1}$ and $m_2 = -\\frac{k}{B_2}$, then set **$m_1 \\times m_2 = -1$** (negative reciprocal!).'
        : 'Find $m_1 = -\\frac{A_1}{B_1}$ and $m_2 = -\\frac{k}{B_2}$, then set **$m_1 = m_2$** for parallel lines.',
      zh: isPerp
        ? '先分別寫出兩條直線的斜率 $m_1$ 與 $m_2$，再套用垂直條件 **$m_1 \\times m_2 = -1$**！'
        : '先分別寫出兩條直線的斜率 $m_1$ 與 $m_2$，再套用平行條件 **$m_1 = m_2$**！',
    },
    checkpointPrompt: {
      en: isPerp
        ? `Set $\\left(-\\frac{${a1}}{${b1}}\\right)\\left(-\\frac{k}{${finalB2}}\\right) = -1 \\Rightarrow ${a1}k = ${-b1 * finalB2}$.`
        : `Set $-\\frac{${a1}}{${b1}} = -\\frac{k}{${finalB2}}$ and cross-multiply to solve for $k$.`,
      zh: isPerp
        ? `列式 $\\left(-\\frac{${a1}}{${b1}}\\right)\\left(-\\frac{k}{${finalB2}}\\right) = -1$，解得 $k = ${finalK}$。`
        : `列式 $-\\frac{${a1}}{${b1}} = -\\frac{k}{${finalB2}}$，解得 $k = ${finalK}$。`,
    },
    workedSteps: [
      {
        en: `Slopes: $m_1 = -\\dfrac{${a1}}{${b1}}$ and $m_2 = -\\dfrac{k}{${finalB2}}$.`,
        zh: `兩直線斜率分別為 $m_1 = -\\dfrac{${a1}}{${b1}}$ 及 $m_2 = -\\dfrac{k}{${finalB2}}$。`,
      },
      {
        en: isPerp
          ? `Since $L_1 \\perp L_2$, $m_1 m_2 = -1 \\Rightarrow \\dfrac{${a1}k}{${b1 * finalB2}} = -1 \\Rightarrow k = ${finalK}$.`
          : `Since $L_1 \\parallel L_2$, $m_1 = m_2 \\Rightarrow -\\dfrac{${a1}}{${b1}} = -\\dfrac{k}{${finalB2}} \\Rightarrow k = ${finalK}$.`,
        zh: isPerp
          ? `因 $L_1 \\perp L_2$，故 $m_1 m_2 = -1 \\Rightarrow k = ${finalK}$。`
          : `因 $L_1 \\parallel L_2$，故 $m_1 = m_2 \\Rightarrow k = ${finalK}$。`,
      },
    ],
  };
}

function tier3(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // HKDSE Paper 2 Classic: Equation of straight line passing through (x0, y0) perpendicular to Ax + By + C = 0
    const A = pick([1, 2, 3, 4] as const, rng);
    const B = pick([-5, -4, -3, -2, 2, 3, 4, 5].filter((v) => Math.abs(v) !== A && gcd(A, Math.abs(v)) === 1), rng);
    const cOld = randInt(-9, 9, rng);
    const x0 = pick([-4, -3, -2, -1, 1, 2, 3, 4] as const, rng);
    const y0 = pick([-4, -3, -2, -1, 1, 2, 3, 4].filter((v) => v !== x0), rng);
    const givenLatex = formatLineGeneral(A, B, cOld);

    // Line perpendicular to Ax + By + C = 0 has normal (-B, A) or (B, -A):
    // B*x - A*y + C_new = 0 where C_new = -(B*x0 - A*y0)
    const perpA = B;
    const perpB = -A;
    const perpC = -(perpA * x0 + perpB * y0);
    const correctLatex = formatLineGeneral(perpA, perpB, perpC);

    // Distractors: parallel through (x0, y0), wrong sign on perp (+A instead of -A), wrong constant sign
    const wrongParallel = formatLineGeneral(A, B, -(A * x0 + B * y0));
    const wrongPerpSign = formatLineGeneral(B, A, -(B * x0 + A * y0));
    const wrongConst = formatLineGeneral(perpA, perpB, perpC === 0 ? 4 : -perpC);

    return {
      id: `coo-t3-eqp-${A}-${B}-${x0}-${y0}`,
      templateId: 'coo-t3-line-eq-perp',
      seedKey: `coo-t3-eqp:${A}:${B}:${x0}:${y0}`,
      nodeId: 'coordinate_geometry',
      tier: 3,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Perpendicular Line Equation', zh: 'HKDSE 卷二・求垂直直線方程' },
      prompt: {
        en: `Find the equation of the straight line passing through $(${x0}, ${y0})$ and **perpendicular** to the straight line $${givenLatex}$.`,
        zh: `求通過點 $(${x0}, ${y0})$ 且**垂直於**直線 $${givenLatex}$ 的直線方程。`,
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: wrongParallel, mistakeCode: 'COO-03' },
          { latex: wrongPerpSign, mistakeCode: 'COO-03' },
          { latex: wrongConst, mistakeCode: 'COO-02' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: '1',
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'COO-03',
      conceptualNudge: {
        en: 'Two steps: (1) Find the perpendicular slope using $m_1 m_2 = -1$; (2) Substitute $(x_0, y_0)$ into point-slope form—and double-check by plugging $(x_0, y_0)$ into your chosen MC option!',
        zh: '分兩步：（1）用 $m_1 m_2 = -1$ 求垂直線斜率；（2）代入點斜式並化為一般式——卷二更可直接把點 $(x_0, y_0)$ 代入選項驗算！',
      },
      checkpointPrompt: {
        en: `Given slope $m_1 = ${formatFractionLatex(-A, B)}$, so perpendicular slope $m_2 = ${formatFractionLatex(B, A)}$. Plug $(${x0}, ${y0})$ into $y - (${y0}) = ${formatFractionLatex(B, A)}(x - (${x0}))$.`,
        zh: `原直線斜率為 $${formatFractionLatex(-A, B)}$，故垂直斜率為 $${formatFractionLatex(B, A)}$；再把點 $(${x0}, ${y0})$ 代入點斜式化簡。`,
      },
      workedSteps: [
        {
          en: `Slope of given line $= ${formatFractionLatex(-A, B)}$, so perpendicular slope $m = ${formatFractionLatex(B, A)}$.`,
          zh: `原直線斜率 $= ${formatFractionLatex(-A, B)}$，垂直直線斜率 $m = ${formatFractionLatex(B, A)}$。`,
        },
        {
          en: `Using point-slope form through $(${x0}, ${y0})$: $${correctLatex}$.`,
          zh: `代入 $(${x0}, ${y0})$ 並整理為一般式得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Classic HKDSE Paper 2 SVG Straight-Line Sign Deduction (ax + by + 1 = 0)
  // x-intercept = -1/a, y-intercept = -1/b
  const xIntPos = randInt(0, 1, rng) === 0;
  const yIntPos = randInt(0, 1, rng) === 0;
  const aPos = !xIntPos; // if x-int > 0, -1/a > 0 => a < 0
  const bPos = !yIntPos; // if y-int > 0, -1/b > 0 => b < 0

  const xIntNum = xIntPos ? 3.2 : -3.2;
  const yIntNum = yIntPos ? 2.6 : -2.6;
  // Line through (xIntNum, 0) and (0, yIntNum): (1/xIntNum)*x + (1/yIntNum)*y - 1 = 0 => (-1/xIntNum)x + (-1/yIntNum)y + 1 = 0
  const plotA = -1 / xIntNum;
  const plotB = -1 / yIntNum;
  const sgn = (pos: boolean) => (pos ? '>' : '<');
  const mkPair = (p1: boolean, p2: boolean) => ({
    latex: `a ${sgn(p1)} 0 \\text{ and } b ${sgn(p2)} 0`,
    label: {
      en: `$a ${sgn(p1)} 0$ and $b ${sgn(p2)} 0$`,
      zh: `$a ${sgn(p1)} 0$ 及 $b ${sgn(p2)} 0$`,
    },
  });
  const correct = mkPair(aPos, bPos);

  return {
    id: `coo-t3-svgab-${aPos ? 'p' : 'n'}-${bPos ? 'p' : 'n'}`,
    templateId: 'coo-t3-svg-line-signs',
    seedKey: `coo-t3-svgab:${aPos}:${bPos}`,
    nodeId: 'coordinate_geometry',
    tier: 3,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Straight-Line Graph Signs', zh: 'HKDSE 卷二・直線圖像常數正負' },
    prompt: {
      en: 'The figure shows the graph of the straight line $ax + by + 1 = 0$, where $a$ and $b$ are constants. Which of the following is true?',
      zh: '圖中所示為直線 $ax + by + 1 = 0$ 的圖像，其中 $a$ 及 $b$ 均為常數。下列何者正確？',
    },
    diagram: {
      kind: 'straight_line',
      lines: [{ A: plotA, B: plotB, C: 1, color: '#0369A1' }],
      equationBadgeLatex: 'ax + by + 1 = 0',
      hideNumericTicks: true,
    },
    options: buildMcOptions(
      correct.latex,
      [
        { ...mkPair(!aPos, bPos), mistakeCode: 'COO-05' },
        { ...mkPair(aPos, !bPos), mistakeCode: 'COO-05' },
        { ...mkPair(!aPos, !bPos), mistakeCode: 'COO-02' },
      ],
      rng,
      correct.label
    ),
    answerType: 'numeric',
    canonicalAnswer: '1',
    canonicalLatex: correct.latex,
    requiredForm: 'none',
    defaultMistakeCode: 'COO-05',
    conceptualNudge: {
      en: 'Find BOTH intercepts algebraically from $ax + by + 1 = 0$: set $y = 0$ to get $x$-intercept $= -\\frac{1}{a}$, and set $x = 0$ to get $y$-intercept $= -\\frac{1}{b}$!',
      zh: '直接用截距判別：代 $y = 0$ 得 $x$ 截距 $= -\\frac{1}{a}$，代 $x = 0$ 得 $y$ 截距 $= -\\frac{1}{b}$，再看圖中截距的正負！',
    },
    checkpointPrompt: {
      en: `From the figure, the $x$-intercept $-\\frac{1}{a} ${xIntPos ? '> 0' : '< 0'}$ (so $a ${sgn(aPos)} 0$), and the $y$-intercept $-\\frac{1}{b} ${yIntPos ? '> 0' : '< 0'}$ (so $b ${sgn(bPos)} 0$).`,
      zh: `由圖可見 $x$ 截距 $-\\frac{1}{a} ${xIntPos ? '> 0' : '< 0'}$（故 $a ${sgn(aPos)} 0$），$y$ 截距 $-\\frac{1}{b} ${yIntPos ? '> 0' : '< 0'}$（故 $b ${sgn(bPos)} 0$）。`,
    },
    workedSteps: [
      {
        en: `Set $y = 0$: $x$-intercept $= -\\frac{1}{a}$. Since the line cuts the ${xIntPos ? 'positive' : 'negative'} $x$-axis, $-\\frac{1}{a} ${xIntPos ? '> 0' : '< 0'} \\Rightarrow a ${sgn(aPos)} 0$.`,
        zh: `代 $y = 0$ 得 $x$ 截距 $= -\\frac{1}{a} ${xIntPos ? '> 0' : '< 0'}$，因此 $a ${sgn(aPos)} 0$。`,
      },
      {
        en: `Set $x = 0$: $y$-intercept $= -\\frac{1}{b}$. Since the line cuts the ${yIntPos ? 'positive' : 'negative'} $y$-axis, $-\\frac{1}{b} ${yIntPos ? '> 0' : '< 0'} \\Rightarrow b ${sgn(bPos)} 0$.`,
        zh: `代 $x = 0$ 得 $y$ 截距 $= -\\frac{1}{b} ${yIntPos ? '> 0' : '< 0'}$，因此 $b ${sgn(bPos)} 0$。`,
      },
    ],
  };
}

function tier4(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Intersection of two straight lines L1 and L2 -> find coordinates (h, k)
    const h = pick([-4, -3, -2, -1, 1, 2, 3, 4] as const, rng);
    const k = pick([-4, -3, -2, -1, 1, 2, 3, 4].filter((v) => v !== h && v !== -h), rng);
    const pairs: Array<[number, number, number, number]> = [
      [1, 1, 2, -1],
      [2, 1, 1, -1],
      [1, 2, 2, -1],
      [3, -1, 1, 2],
      [2, -3, 1, 1],
      [3, 2, 1, -1],
    ];
    const [a1, b1, a2, b2] = pick(pairs, rng);
    const c1 = -(a1 * h + b1 * k);
    const c2 = -(a2 * h + b2 * k);
    const l1 = formatLineGeneral(a1, b1, c1);
    const l2 = formatLineGeneral(a2, b2, c2);
    const correctLatex = `(${h}, ${k})`;

    return {
      id: `coo-t4-int-${h}-${k}-${a1}-${b1}`,
      templateId: 'coo-t4-intersection',
      seedKey: `coo-t4-int:${h}:${k}:${a1}:${b1}`,
      nodeId: 'coordinate_geometry',
      tier: 4,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Intersection of Two Lines', zh: 'HKDSE 卷二・兩直線交點' },
      prompt: {
        en: `Find the coordinates of the **point of intersection** of the straight lines $${l1}$ and $${l2}$.`,
        zh: `求直線 $${l1}$ 與 $${l2}$ 的**交點坐標**。`,
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `(${k}, ${h})`, mistakeCode: 'COO-04' },
          { latex: `(${-h}, ${k})`, mistakeCode: 'COO-02' },
          { latex: `(${h}, ${-k})`, mistakeCode: 'COO-02' },
        ],
        rng
      ),
      answerType: 'coordinate',
      canonicalAnswer: `(${h}, ${k})`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'COO-02',
      conceptualNudge: {
        en: 'Solve the two linear equations simultaneously—or in Paper 2, plug each MC coordinate directly into BOTH equations to see which point satisfies both!',
        zh: '聯立解兩條一次方程——在卷二中亦可直接把選項坐標代入兩條直線方程快速核對！',
      },
      checkpointPrompt: {
        en: `Check $(x, y) = (${h}, ${k})$: both $${l1}$ and $${l2}$ equal $0$.`,
        zh: `將 $(${h}, ${k})$ 代入兩條直線方程驗證，兩式均等於 $0$。`,
      },
      workedSteps: [
        {
          en: `Solve simultaneously: $${a1}x ${b1 >= 0 ? `+ ${b1}y` : `- ${Math.abs(b1)}y`} = ${-c1}$ and $${a2}x ${b2 >= 0 ? `+ ${b2}y` : `- ${Math.abs(b2)}y`} = ${-c2}$.`,
          zh: `整理為聯立方程組並消元求解（亦可用 Casio fx-50FH II 聯立方程 Program 驗算）。`,
        },
        {
          en: `Solving gives $x = ${h}$ and $y = ${k}$, so the intersection is $${correctLatex}$.`,
          zh: `解得 $x = ${h}$、$y = ${k}$，故交點坐標為 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Live SVG Straight Line bounded with x-axis and y-axis -> Area of triangle OAB
  const xInt = pick([-8, -6, -4, 4, 6, 8, 10] as const, rng);
  const yInt = pick([-8, -6, -4, 3, 4, 6, 8].filter((v) => Math.abs(v) !== Math.abs(xInt)), rng);
  // Line through (xInt, 0) and (0, yInt): yInt*x + xInt*y - xInt*yInt = 0
  const eqLatex = formatLineGeneral(yInt, xInt, -xInt * yInt);
  const area = (Math.abs(xInt) * Math.abs(yInt)) / 2;

  return {
    id: `coo-t4-area-${xInt}-${yInt}`,
    templateId: 'coo-t4-svg-axis-triangle',
    seedKey: `coo-t4-area:${xInt}:${yInt}`,
    nodeId: 'coordinate_geometry',
    tier: 4,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Area Bounded by Line & Axes', zh: 'HKDSE 卷二・直線與坐標軸三角形面積' },
    prompt: {
      en: `In the figure, the straight line $L: ${eqLatex}$ cuts the $x$-axis and the $y$-axis at $A$ and $B$ respectively. Find the **area of $\\triangle OAB$** (in sq. units).`,
      zh: `圖中，直線 $L: ${eqLatex}$ 分別與 $x$ 軸及 $y$ 軸交於 $A$ 及 $B$。求 **$\\triangle OAB$ 的面積**（平方單位）。`,
    },
    diagram: {
      kind: 'straight_line',
      lines: [{ A: yInt, B: xInt, C: -xInt * yInt, label: 'L', color: '#0369A1' }],
      equationBadgeLatex: eqLatex,
      points: [
        { x: xInt, y: 0, label: 'A', color: '#0F766E' },
        { x: 0, y: yInt, label: 'B', color: '#D97706' },
      ],
      shadePolygon: [
        [0, 0],
        [xInt, 0],
        [0, yInt],
      ],
    },
    options: buildMcOptions(
      `${area}`,
      [
        { latex: `${2 * area}`, mistakeCode: 'COO-05' },
        { latex: `${Math.abs(xInt) + Math.abs(yInt)}`, mistakeCode: 'COO-05' },
        { latex: `${area + Math.abs(xInt)}`, mistakeCode: 'COO-02' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${area}`,
    canonicalLatex: `${area}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'COO-05',
    conceptualNudge: {
      en: 'Find both intercepts first ($y = 0$ for $A$, $x = 0$ for $B$). Remember lengths $OA$ and $OB$ are positive, and $\\triangle OAB$ is right-angled at $O$!',
      zh: '先分別代 $y = 0$ 及 $x = 0$ 求 $A$、$B$ 截距；留意邊長 $OA, OB$ 必為正數，且 $\\angle AOB = 90^\\circ$！',
    },
    checkpointPrompt: {
      en: `$OA = |${xInt}| = ${Math.abs(xInt)}$ and $OB = |${yInt}| = ${Math.abs(yInt)}$. Compute $\\frac{1}{2} \\times OA \\times OB$.`,
      zh: `$OA = ${Math.abs(xInt)}$、$OB = ${Math.abs(yInt)}$，代面積公式 $\\frac{1}{2} \\times OA \\times OB$。`,
    },
    workedSteps: [
      {
        en: `Set $y = 0 \\Rightarrow x = ${xInt}$, so $OA = ${Math.abs(xInt)}$; set $x = 0 \\Rightarrow y = ${yInt}$, so $OB = ${Math.abs(yInt)}$.`,
        zh: `代 $y = 0$ 得 $OA = ${Math.abs(xInt)}$；代 $x = 0$ 得 $OB = ${Math.abs(yInt)}$。`,
      },
      {
        en: `Area of $\\triangle OAB = \\dfrac{1}{2} \\times ${Math.abs(xInt)} \\times ${Math.abs(yInt)} = ${area}$.`,
        zh: `$\\triangle OAB$ 面積 $= \\dfrac{1}{2} \\times ${Math.abs(xInt)} \\times ${Math.abs(yInt)} = ${area}$。`,
      },
    ],
  };
}

function tier5(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Classic HKDSE Paper 2 Tier 5: Two Straight Lines SVG Graph + I, II, III Statements!
    // L1: y = ax + b (positive slope a > 0, positive y-int b > 0)
    // L2: y = cx + d (negative slope c < 0, lower or higher y-int)
    const pattern = randInt(0, 2, rng);

    let a: number, b: number, c: number, d: number;
    let statements: StatementItem[];
    let correctKey: string;
    let correctLabel: { en: string; zh: string };
    let wrongOpts: Array<{ latex: string; label: { en: string; zh: string }; mistakeCode: 'COO-02' | 'COO-05' | 'COO-01' }>;
    let reason: { en: string; zh: string };

    if (pattern === 0) {
      // L1 rises (a=0.8, b=3), L2 falls (c=-0.6, d=1.2) -> a > 0, c < 0, b > d > 0
      // I: a > c (T), II: b > d (T), III: ac > 0 (F)
      a = 0.8;
      b = 3.0;
      c = -0.6;
      d = 1.1;
      statements = [
        { roman: 'I', text: { en: '$a > c$', zh: '$a > c$' } },
        { roman: 'II', text: { en: '$b > d$', zh: '$b > d$' } },
        { roman: 'III', text: { en: '$ac > 0$', zh: '$ac > 0$' } },
      ];
      correctKey = '\\text{I and II only}';
      correctLabel = { en: 'I and II only', zh: '只有 I 及 II' };
      wrongOpts = [
        { latex: '\\text{I only}', label: { en: 'I only', zh: '只有 I' }, mistakeCode: 'COO-05' },
        { latex: '\\text{I and III only}', label: { en: 'I and III only', zh: '只有 I 及 III' }, mistakeCode: 'COO-02' },
        { latex: '\\text{II and III only}', label: { en: 'II and III only', zh: '只有 II 及 III' }, mistakeCode: 'COO-05' },
      ];
      reason = {
        en: 'I is true ($a > 0 > c$). II is true ($L_1$ cuts the $y$-axis higher than $L_2$, so $b > d$). III is FALSE because $a > 0$ and $c < 0 \\Rightarrow ac < 0$.',
        zh: 'I 正確（$a > 0 > c$）；II 正確（$L_1$ 的 $y$ 截距高於 $L_2$，故 $b > d$）；III 錯誤（$a, c$ 異號，故 $ac < 0$）。',
      };
    } else if (pattern === 1) {
      // L1 rises gently (a=0.45, b=-1.2), L2 rises steeply (c=1.35, d=1.8) -> c > a > 0, d > 0 > b
      // I: a > c (F), II: b < d (T), III: ac > 0 (T)
      a = 0.45;
      b = -1.2;
      c = 1.35;
      d = 1.8;
      statements = [
        { roman: 'I', text: { en: '$a > c$', zh: '$a > c$' } },
        { roman: 'II', text: { en: '$b < d$', zh: '$b < d$' } },
        { roman: 'III', text: { en: '$ac > 0$', zh: '$ac > 0$' } },
      ];
      correctKey = '\\text{II and III only}';
      correctLabel = { en: 'II and III only', zh: '只有 II 及 III' };
      wrongOpts = [
        { latex: '\\text{I and II only}', label: { en: 'I and II only', zh: '只有 I 及 II' }, mistakeCode: 'COO-01' },
        { latex: '\\text{I and III only}', label: { en: 'I and III only', zh: '只有 I 及 III' }, mistakeCode: 'COO-05' },
        { latex: '\\text{I, II and III}', label: { en: 'I, II and III', zh: 'I、II 及 III' }, mistakeCode: 'COO-01' },
      ];
      reason = {
        en: 'I is FALSE ($L_2$ is steeper upwards than $L_1$, so $c > a$). II is true ($b < 0 < d$). III is true (both slopes are positive, so $ac > 0$).',
        zh: 'I 錯誤（$L_2$ 較 $L_1$ 陡斜，故 $c > a$）；II 正確（$b < 0 < d$）；III 正確（兩線斜率皆正，故 $ac > 0$）。',
      };
    } else {
      // L1 falls (a=-0.7, b=2.4), L2 rises (c=0.9, d=-1.5) -> a < 0 < c, b > 0 > d
      // I: a < c (T), II: bd > 0 (F), III: b > d (T)
      a = -0.7;
      b = 2.4;
      c = 0.9;
      d = -1.5;
      statements = [
        { roman: 'I', text: { en: '$a < c$', zh: '$a < c$' } },
        { roman: 'II', text: { en: '$bd > 0$', zh: '$bd > 0$' } },
        { roman: 'III', text: { en: '$b > d$', zh: '$b > d$' } },
      ];
      correctKey = '\\text{I and III only}';
      correctLabel = { en: 'I and III only', zh: '只有 I 及 III' };
      wrongOpts = [
        { latex: '\\text{I and II only}', label: { en: 'I and II only', zh: '只有 I 及 II' }, mistakeCode: 'COO-05' },
        { latex: '\\text{II and III only}', label: { en: 'II and III only', zh: '只有 II 及 III' }, mistakeCode: 'COO-02' },
        { latex: '\\text{I only}', label: { en: 'I only', zh: '只有 I' }, mistakeCode: 'COO-05' },
      ];
      reason = {
        en: 'I is true ($a < 0 < c$). II is FALSE ($b > 0$ and $d < 0 \\Rightarrow bd < 0$). III is true ($b > 0 > d$).',
        zh: 'I 正確（$a < 0 < c$）；II 錯誤（$b > 0$、$d < 0$，故 $bd < 0$）；III 正確（$b > d$）。',
      };
    }

    return {
      id: `coo-t5-twoline-${pattern}`,
      templateId: 'coo-t5-svg-roman-two-lines',
      seedKey: `coo-t5-twoline:${pattern}`,
      nodeId: 'coordinate_geometry',
      tier: 5,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Two-Line Graph I, II, III', zh: 'HKDSE 卷二・雙直線圖像判斷題' },
      prompt: {
        en: 'The figure shows the graphs of the straight lines $L_1: y = ax + b$ and $L_2: y = cx + d$. Which of the following is/are true?',
        zh: '圖中所示為直線 $L_1: y = ax + b$ 及 $L_2: y = cx + d$ 的圖像。下列何者正確？',
      },
      diagram: {
        kind: 'straight_line',
        lines: [
          { A: a, B: -1, C: b, label: 'L₁', color: '#0369A1' },
          { A: c, B: -1, C: d, label: 'L₂', color: '#D97706' },
        ],
        equationBadgeLatex: 'L_1: y = ax + b \\quad | \\quad L_2: y = cx + d',
        hideNumericTicks: true,
      },
      statements,
      options: buildMcOptions(correctKey, wrongOpts, rng, correctLabel),
      answerType: 'numeric',
      canonicalAnswer: '1',
      canonicalLatex: correctKey,
      requiredForm: 'none',
      defaultMistakeCode: 'COO-05',
      conceptualNudge: {
        en: 'Compare TWO geometric features separately: (1) Slopes $a, c$ (rising $= +$, falling $= -$, steeper $=$ larger magnitude); (2) $y$-intercepts $b, d$ (height where each line crosses the $y$-axis).',
        zh: '分開比較兩大特徵：（1）斜率 $a, c$（向右上升為正、下降為負，越陡數值越大）；（2）$y$ 截距 $b, d$（兩線與 $y$ 軸交點的高低）。',
      },
      checkpointPrompt: {
        en: 'Verify each statement I, II, III individually and use the × button to cross out options as soon as you prove one statement false!',
        zh: '逐一核驗 I、II、III 的真偽，一旦證明某句錯誤即用右側 × 排除法刪去相關選項！',
      },
      workedSteps: [
        {
          en: 'Read slopes ($a$ for $L_1$, $c$ for $L_2$) and $y$-intercepts ($b$ for $L_1$, $d$ for $L_2$) directly from the figure.',
          zh: '由圖判讀兩線的斜率（$a, c$）與 $y$ 截距（$b, d$）。',
        },
        reason,
        {
          en: `Therefore the correct answer is **${correctLabel.en}**.`,
          zh: `因此正確選項為 **${correctLabel.zh}**。`,
        },
      ],
    };
  }

  // Variant 1: Equation of Perpendicular Bisector of segment AB (HKDSE Paper 2 classic!)
  const mx = randInt(-3, 3, rng);
  const my = randInt(-3, 3, rng);
  const halfDx = pick([1, 2, 3] as const, rng);
  const halfDy = pick([-3, -2, -1, 1, 2, 3].filter((v) => Math.abs(v) !== halfDx && gcd(halfDx, Math.abs(v)) === 1), rng);
  const x1 = mx - halfDx;
  const y1 = my - halfDy;
  const x2 = mx + halfDx;
  const y2 = my + halfDy;

  // Direction of AB is (halfDx, halfDy) -> Normal to perpendicular bisector IS (halfDx, halfDy)!
  // So equation is: halfDx*x + halfDy*y - (halfDx*mx + halfDy*my) = 0
  const A = halfDx;
  const B = halfDy;
  const C = -(A * mx + B * my);
  const correctLatex = formatLineGeneral(A, B, C);

  // Distractors: line AB itself, wrong sign on B, wrong constant
  const wrongLineAB = formatLineGeneral(halfDy, -halfDx, -(halfDy * mx - halfDx * my));
  const wrongSlopeSign = formatLineGeneral(A, -B, -(A * mx - B * my));
  const wrongConst = formatLineGeneral(A, B, C === 0 ? 4 : -C);

  return {
    id: `coo-t5-pb-${x1}-${y1}-${x2}-${y2}`,
    templateId: 'coo-t5-perp-bisector',
    seedKey: `coo-t5-pb:${x1}:${y1}:${x2}:${y2}`,
    nodeId: 'coordinate_geometry',
    tier: 5,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Perpendicular Bisector', zh: 'HKDSE 卷二・垂直平分線方程' },
    prompt: {
      en: `Find the equation of the **perpendicular bisector** of the line segment joining $A(${x1}, ${y1})$ and $B(${x2}, ${y2})$.`,
      zh: `求連接 $A(${x1}, ${y1})$ 及 $B(${x2}, ${y2})$ 的線段之**垂直平分線方程**。`,
    },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: wrongLineAB, mistakeCode: 'COO-03' },
        { latex: wrongSlopeSign, mistakeCode: 'COO-03' },
        { latex: wrongConst, mistakeCode: 'COO-04' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: '1',
    canonicalLatex: correctLatex,
    requiredForm: 'none',
    defaultMistakeCode: 'COO-03',
    conceptualNudge: {
      en: 'A perpendicular bisector needs TWO ingredients: (1) the **mid-point** $M$ of $AB$, and (2) the **perpendicular slope** $-\\frac{1}{m_{AB}}$.',
      zh: '求垂直平分線分兩步：（1）求 $AB$ 的**中點** $M$；（2）用 $m_1 m_2 = -1$ 求**垂直斜率**！',
    },
    checkpointPrompt: {
      en: `Mid-point $M = (${mx}, ${my})$ and $m_{AB} = ${formatFractionLatex(halfDy, halfDx)}$, so $m_{\\perp} = ${formatFractionLatex(-halfDx, halfDy)}$. Plug $M(${mx}, ${my})$ into the choices to verify fast!`,
      zh: `中點 $M = (${mx}, ${my})$，$m_{AB} = ${formatFractionLatex(halfDy, halfDx)}$，故垂直斜率為 $${formatFractionLatex(-halfDx, halfDy)}$。`,
    },
    workedSteps: [
      {
        en: `Mid-point of $AB$: $M = \\left(\\frac{${x1}+(${x2})}{2}, \\frac{${y1}+(${y2})}{2}\\right) = (${mx}, ${my})$.`,
        zh: `先求 $AB$ 中點：$M = (${mx}, ${my})$。`,
      },
      {
        en: `Slope of $AB$ $= ${formatFractionLatex(halfDy, halfDx)}$, so perpendicular slope $m = ${formatFractionLatex(-halfDx, halfDy)}$.`,
        zh: `$AB$ 斜率為 $${formatFractionLatex(halfDy, halfDx)}$，故垂直平分線斜率為 $${formatFractionLatex(-halfDx, halfDy)}$。`,
      },
      {
        en: `Equation through $(${mx}, ${my})$: $${correctLatex}$.`,
        zh: `代入點斜式並化為一般式得 $${correctLatex}$。`,
      },
    ],
  };
}

export function generateCoordinateGeometryQuestion(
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
