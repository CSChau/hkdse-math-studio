import type { QuestionFormat, QuestionSpec, Tier } from '../../types';
import {
  buildMcOptions,
  formatFractionLatex,
  formatFractionPlain,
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
    // Pure square root x^2 = k^2 -> x = k or -k (catches missing negative root QUD-01)
    const k = randInt(2, 12, rng);
    const kSq = k * k;
    const correctLatex = `x = ${k} \\text{ or } -${k}`;

    return {
      id: `qud-t1-sq-${k}`,
      templateId: 'qud-t1-pure-square',
      seedKey: `qud-t1-sq:${k}`,
      nodeId: 'quadratic_equations',
      tier: 1,
      format,
      topicTag: { en: 'Square Root Method', zh: '平方根法解二次方程' },
      prompt: {
        en: `Solve the quadratic equation $x^2 = ${kSq}$.`,
        zh: `解一元二次方程 $x^2 = ${kSq}$。`,
      },
      inputPlaceholder: { en: `e.g. ${k}, -${k}`, zh: `例如 ${k}, -${k}` },
      inputHint: {
        en: 'Separate multiple roots with a comma (e.g. 5, -5).',
        zh: '多個解請用逗號分隔（例如 5, -5）。',
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `x = ${k}`, mistakeCode: 'QUD-01' },
          { latex: `x = ${kSq} \\text{ or } -${kSq}`, mistakeCode: 'QUD-01' },
          { latex: `x = ${k} \\text{ or } 0`, mistakeCode: 'QUD-01' },
        ],
        rng
      ),
      answerType: 'roots_set',
      canonicalAnswer: `-${k}, ${k}`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'QUD-01',
      conceptualNudge: {
        en: 'Remember that squaring a negative number ALSO produces a positive number! How many real solutions does $x^2 = k^2$ have?',
        zh: '記住負數的平方同樣是正數！方程 $x^2 = k^2$ 應該有多少個實數解？',
      },
      checkpointPrompt: {
        en: `Check both $(${k})^2 = ${kSq}$ and $(-${k})^2 = ${kSq}$. Did you include both roots?`,
        zh: `驗算 $(${k})^2 = ${kSq}$ 與 $(-${k})^2 = ${kSq}$：你是否兩個根都寫出來了？`,
      },
      workedSteps: [
        {
          en: `Take the positive and negative square roots: $x = \\pm\\sqrt{${kSq}}$.`,
          zh: `兩邊取正負平方根：$x = \\pm\\sqrt{${kSq}}$。`,
        },
        {
          en: `Therefore $x = ${k}$ or $x = -${k}$.`,
          zh: `因此 $x = ${k}$ 或 $x = -${k}$。`,
        },
      ],
    };
  }

  // Variant 1: Factored form (x - p)(x - q) = 0
  const p = pick([-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6] as const, rng);
  const q = pick([-6, -4, -3, -2, -1, 1, 2, 3, 4, 5, 7].filter((v) => v !== p && v !== -p), rng);
  const eqLatex = `${formatLinearFactor(1, -p, 'x')}${formatLinearFactor(1, -q, 'x')} = 0`;
  const [lo, hi] = p < q ? [p, q] : [q, p];
  const correctLatex = `x = ${lo} \\text{ or } ${hi}`;

  return {
    id: `qud-t1-fac-${lo}-${hi}`,
    templateId: 'qud-t1-zero-product',
    seedKey: `qud-t1-fac:${lo}:${hi}`,
    nodeId: 'quadratic_equations',
    tier: 1,
    format,
    topicTag: { en: 'Zero-Product Property', zh: '因式積為零性質' },
    prompt: {
      en: `Solve $${eqLatex}$.`,
      zh: `解方程 $${eqLatex}$。`,
    },
    inputPlaceholder: { en: `e.g. ${lo}, ${hi}`, zh: `例如 ${lo}, ${hi}` },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x = ${-hi} \\text{ or } ${-lo}`, mistakeCode: 'QUD-02' },
        { latex: `x = ${lo} \\text{ or } ${-hi}`, mistakeCode: 'QUD-02' },
        { latex: `x = ${hi}`, mistakeCode: 'QUD-01' },
      ],
      rng
    ),
    answerType: 'roots_set',
    canonicalAnswer: `${lo}, ${hi}`,
    canonicalLatex: correctLatex,
    requiredForm: 'none',
    defaultMistakeCode: 'QUD-02',
    conceptualNudge: {
      en: 'If $A \\cdot B = 0$, then either $A = 0$ or $B = 0$. Solve each bracket separately!',
      zh: '若兩括號之積為 $0$，則必有其中一個括號等於 $0$。試將每個括號分別設為 $0$ 求解！',
    },
    checkpointPrompt: {
      en: `Set $${formatLinearFactor(1, -p, 'x')} = 0$ and $${formatLinearFactor(1, -q, 'x')} = 0$. Watch the sign change when moving constants across "$=$".`,
      zh: `分別解 $${formatLinearFactor(1, -p, 'x')} = 0$ 及 $${formatLinearFactor(1, -q, 'x')} = 0$，留意移項變號！`,
    },
    workedSteps: [
      {
        en: `By the zero-product rule: $x ${-p >= 0 ? `+ ${-p}` : `- ${p}`} = 0$ or $x ${-q >= 0 ? `+ ${-q}` : `- ${q}`} = 0$.`,
        zh: `由因式積為零性質，令每個因式分別等於 $0$。`,
      },
      {
        en: `Solving gives $${correctLatex}$.`,
        zh: `解得 $${correctLatex}$。`,
      },
    ],
  };
}

function tier2(format: QuestionFormat, rng: Rng): QuestionSpec {
  // Solve monic quadratic x^2 + bx + c = 0 by factor method
  const r1 = pick([-8, -6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6] as const, rng);
  const r2 = pick([-7, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 7].filter((v) => v !== r1 && v !== -r1), rng);
  const b = -(r1 + r2);
  const c = r1 * r2;
  const poly = formatPoly([1, b, c], 'x');
  const [lo, hi] = r1 < r2 ? [r1, r2] : [r2, r1];
  const correctLatex = `x = ${lo} \\text{ or } ${hi}`;

  return {
    id: `qud-t2-monic-${lo}-${hi}`,
    templateId: 'qud-t2-monic-solve',
    seedKey: `qud-t2-monic:${lo}:${hi}`,
    nodeId: 'quadratic_equations',
    tier: 2,
    format,
    topicTag: { en: 'Solving by Factor Method', zh: '因式分解法解方程' },
    prompt: {
      en: `Solve $${poly} = 0$.`,
      zh: `解一元二次方程 $${poly} = 0$。`,
    },
    inputPlaceholder: { en: `e.g. ${lo}, ${hi}`, zh: `例如 ${lo}, ${hi}` },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x = ${-hi} \\text{ or } ${-lo}`, mistakeCode: 'QUD-02' },
        { latex: `x = ${lo} \\text{ or } ${-hi}`, mistakeCode: 'QUD-02' },
        { latex: `x = ${hi}`, mistakeCode: 'QUD-01' },
      ],
      rng
    ),
    answerType: 'roots_set',
    canonicalAnswer: `${lo}, ${hi}`,
    canonicalLatex: correctLatex,
    requiredForm: 'none',
    defaultMistakeCode: 'QUD-02',
    conceptualNudge: {
      en: `Factor the left-hand side into $(x - r_1)(x - r_2) = 0$ first, then read each root carefully.`,
      zh: `先用十字相乘法將左方因式分解為 $(x - r_1)(x - r_2) = 0$，再由各括號讀出根。`,
    },
    checkpointPrompt: {
      en: `Factoring gives $${formatLinearFactor(1, -lo, 'x')}${formatLinearFactor(1, -hi, 'x')} = 0$. What values of $x$ make each bracket $0$?`,
      zh: `分解為 $${formatLinearFactor(1, -lo, 'x')}${formatLinearFactor(1, -hi, 'x')} = 0$，檢查每個括號為零時的 $x$ 值。`,
    },
    workedSteps: [
      {
        en: `Factorize the left-hand side: $${formatLinearFactor(1, -lo, 'x')}${formatLinearFactor(1, -hi, 'x')} = 0$.`,
        zh: `因式分解左方：$${formatLinearFactor(1, -lo, 'x')}${formatLinearFactor(1, -hi, 'x')} = 0$。`,
      },
      {
        en: `Hence $${correctLatex}$.`,
        zh: `因此解得 $${correctLatex}$。`,
      },
    ],
  };
}

function tier3(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Non-zero RHS trap: x(x + d) = k
    const posRoot = randInt(2, 6, rng);
    const negRoot = -randInt(posRoot + 1, posRoot + 5, rng);
    // (x - posRoot)(x - negRoot) = 0 => x^2 + (-posRoot - negRoot)x = -posRoot*negRoot
    const d = -(posRoot + negRoot); // positive since |negRoot| > posRoot
    const rhs = -(posRoot * negRoot); // positive
    const eqLatex = `x(x + ${d}) = ${rhs}`;
    const correctLatex = `x = ${negRoot} \\text{ or } ${posRoot}`;

    return {
      id: `qud-t3-rhs-${posRoot}-${negRoot}`,
      templateId: 'qud-t3-nonzero-rhs',
      seedKey: `qud-t3-rhs:${posRoot}:${negRoot}`,
      nodeId: 'quadratic_equations',
      tier: 3,
      format,
      topicTag: { en: 'Standard Form Rearrangement', zh: '化為標準式求解' },
      prompt: {
        en: `Solve $${eqLatex}$.`,
        zh: `解方程 $${eqLatex}$。`,
      },
      inputPlaceholder: { en: `e.g. ${negRoot}, ${posRoot}`, zh: `例如 ${negRoot}, ${posRoot}` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `x = ${rhs} \\text{ or } ${rhs - d}`, mistakeCode: 'QUD-03' },
          { latex: `x = ${-posRoot} \\text{ or } ${-negRoot}`, mistakeCode: 'QUD-02' },
          { latex: `x = 0 \\text{ or } -${d}`, mistakeCode: 'QUD-03' },
        ],
        rng
      ),
      answerType: 'roots_set',
      canonicalAnswer: `${negRoot}, ${posRoot}`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'QUD-03',
      conceptualNudge: {
        en: `The right-hand side is $${rhs}$, NOT $0$! Expand the left side and move $${rhs}$ across so the equation equals $0$ first.`,
        zh: `右方是 $${rhs}$ 而非 $0$！必先展開左方並把 $${rhs}$ 移項令右方等於 $0$，才可因式分解。`,
      },
      checkpointPrompt: {
        en: `Rearranging gives $x^2 + ${d}x - ${rhs} = 0$. Now factorize this standard quadratic equation.`,
        zh: `整理為標準式 $x^2 + ${d}x - ${rhs} = 0$，再用十字相乘法求解。`,
      },
      workedSteps: [
        {
          en: `Expand and move $${rhs}$ to the left: $x^2 + ${d}x - ${rhs} = 0$.`,
          zh: `展開並移項：$x^2 + ${d}x - ${rhs} = 0$。`,
        },
        {
          en: `Factorize: $(x - ${posRoot})(x + ${Math.abs(negRoot)}) = 0$.`,
          zh: `因式分解：$(x - ${posRoot})(x + ${Math.abs(negRoot)}) = 0$。`,
        },
        {
          en: `Therefore $${correctLatex}$.`,
          zh: `因此解得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Non-monic quadratic (ax - b)(x - c) = 0 -> rational root b/a and integer root c
  const a = pick([2, 3] as const, rng);
  const bCandidates = [-5, -4, -2, -1, 1, 2, 4, 5].filter((v) => gcd(a, Math.abs(v)) === 1);
  const b = pick(bCandidates, rng);
  const c = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5] as const, rng);
  // Expand (ax - b)(x - c) = a x^2 - (ac + b) x + bc
  const poly = formatPoly([a, -(a * c + b), b * c], 'x');
  const r1Latex = formatFractionLatex(b, a);
  const r1Plain = formatFractionPlain(b, a);
  const correctLatex = `x = ${r1Latex} \\text{ or } ${c}`;

  return {
    id: `qud-t3-nonmonic-${a}-${b}-${c}`,
    templateId: 'qud-t3-nonmonic',
    seedKey: `qud-t3-nonmonic:${a}:${b}:${c}`,
    nodeId: 'quadratic_equations',
    tier: 3,
    format,
    topicTag: { en: 'General Quadratic Solving', zh: '一般二次方程求解' },
    prompt: {
      en: `Solve $${poly} = 0$.`,
      zh: `解一元二次方程 $${poly} = 0$。`,
    },
    inputPlaceholder: { en: `e.g. ${r1Plain}, ${c}`, zh: `例如 ${r1Plain}, ${c}` },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x = ${formatFractionLatex(-b, a)} \\text{ or } ${-c}`, mistakeCode: 'QUD-02' },
        { latex: `x = ${b} \\text{ or } ${c}`, mistakeCode: 'QUD-02' },
        { latex: `x = ${formatFractionLatex(b, a)} \\text{ or } ${-c}`, mistakeCode: 'QUD-02' },
      ],
      rng
    ),
    answerType: 'roots_set',
    canonicalAnswer: `${r1Plain}, ${c}`,
    canonicalLatex: correctLatex,
    requiredForm: 'none',
    defaultMistakeCode: 'QUD-02',
    conceptualNudge: {
      en: `Use cross-method with leading term $${a}x^2 = (${a}x)(x)$, then set both linear brackets equal to $0$.`,
      zh: `首項 $${a}x^2$ 拆成 $(${a}x)(x)$ 作十字相乘，並記得從 $(${a}x - b) = 0$ 解出分數根。`,
    },
    checkpointPrompt: {
      en: `Factorize as $${formatLinearFactor(a, -b, 'x')}${formatLinearFactor(1, -c, 'x')} = 0$. Solve $${a}x ${-b >= 0 ? `+ ${-b}` : `- ${b}`} = 0$ carefully!`,
      zh: `分解為 $${formatLinearFactor(a, -b, 'x')}${formatLinearFactor(1, -c, 'x')} = 0$，留意解一次方程時要除以 $${a}$。`,
    },
    workedSteps: [
      {
        en: `Factorize: $${formatLinearFactor(a, -b, 'x')}${formatLinearFactor(1, -c, 'x')} = 0$.`,
        zh: `因式分解：$${formatLinearFactor(a, -b, 'x')}${formatLinearFactor(1, -c, 'x')} = 0$。`,
      },
      {
        en: `Set each factor to $0$: $x = ${r1Latex}$ or $x = ${c}$.`,
        zh: `令每個因式為 $0$，解得 $${correctLatex}$。`,
      },
    ],
  };
}

function tier4(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Classic HKDSE Common-Factor Cancellation Trap: (x - a)^2 = k(x - a)
    const a = randInt(1, 6, rng);
    const k = randInt(2, 7, rng);
    const root2 = a + k;
    const eqLatex = `(x - ${a})^2 = ${k}(x - ${a})`;
    const correctLatex = `x = ${a} \\text{ or } ${root2}`;

    return {
      id: `qud-t4-trap-${a}-${k}`,
      templateId: 'qud-t4-common-factor-trap',
      seedKey: `qud-t4-trap:${a}:${k}`,
      nodeId: 'quadratic_equations',
      tier: 4,
      format,
      topicTag: { en: 'HKDSE Common-Factor Root Trap', zh: 'HKDSE 公因式漏根陷阱' },
      prompt: {
        en: `Solve $${eqLatex}$.`,
        zh: `解方程 $${eqLatex}$。`,
      },
      inputPlaceholder: { en: `e.g. ${a}, ${root2}`, zh: `例如 ${a}, ${root2}` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `x = ${root2}`, mistakeCode: 'QUD-04' },
          { latex: `x = -${a} \\text{ or } ${root2}`, mistakeCode: 'QUD-02' },
          { latex: `x = ${a} \\text{ or } ${k}`, mistakeCode: 'QUD-03' },
        ],
        rng
      ),
      answerType: 'roots_set',
      canonicalAnswer: `${a}, ${root2}`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'QUD-04',
      conceptualNudge: {
        en: `Do NOT divide both sides by $(x - ${a})$—if $x = ${a}$, you would be dividing by zero! Move all terms to one side and factor.`,
        zh: `切勿兩邊同除以 $(x - ${a})$，因為 $(x - ${a})$ 可以是 $0$！應移項令右方為零，再抽公因式 $(x - ${a})$。`,
      },
      checkpointPrompt: {
        en: `Move terms to the left: $(x - ${a})^2 - ${k}(x - ${a}) = 0 \\Rightarrow (x - ${a})[(x - ${a}) - ${k}] = 0$.`,
        zh: `移項抽公因式得 $(x - ${a})[(x - ${a}) - ${k}] = 0$，從而得出兩個解！`,
      },
      workedSteps: [
        {
          en: `Move all terms to the left: $(x - ${a})^2 - ${k}(x - ${a}) = 0$.`,
          zh: `全部移至左方：$(x - ${a})^2 - ${k}(x - ${a}) = 0$。`,
        },
        {
          en: `Factor out $(x - ${a})$: $(x - ${a})(x - ${a} - ${k}) = 0 \\Rightarrow (x - ${a})(x - ${root2}) = 0$.`,
          zh: `抽出公因式 $(x - ${a})$：$(x - ${a})(x - ${root2}) = 0$。`,
        },
        {
          en: `Therefore $${correctLatex}$.`,
          zh: `因此解得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Given one root r1 of x^2 + bx + k = 0, find the OTHER root (pure Foundation: substitute r1 -> find k -> factor)
  const r1 = pick([-5, -4, -3, -2, 2, 3, 4, 5] as const, rng);
  const r2 = pick([-6, -5, -4, -3, -1, 1, 3, 4, 5, 6].filter((v) => v !== r1 && v !== -r1), rng);
  const b = -(r1 + r2);
  const k = r1 * r2;
  const polyWithK = `${formatPoly([1, b, 0], 'x')} + k = 0`;

  return {
    id: `qud-t4-other-${r1}-${r2}`,
    templateId: 'qud-t4-known-root',
    seedKey: `qud-t4-other:${r1}:${r2}`,
    nodeId: 'quadratic_equations',
    tier: 4,
    format,
    topicTag: { en: 'Substituting a Known Root', zh: '代入已知根求未知數與另一根' },
    prompt: {
      en: `Given that $x = ${r1}$ is a root of the quadratic equation $${polyWithK}$, find the **other root** of the equation.`,
      zh: `已知 $x = ${r1}$ 是一元二次方程 $${polyWithK}$ 的一個根，求該方程的**另一個根**。`,
    },
    inputPlaceholder: { en: `e.g. ${r2}`, zh: `例如 ${r2}` },
    options: buildMcOptions(
      `${r2}`,
      [
        { latex: `${-r2}`, mistakeCode: 'QUD-02' },
        { latex: `${k}`, mistakeCode: 'QUD-03' },
        { latex: `${r1}`, mistakeCode: 'QUD-01' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${r2}`,
    canonicalLatex: `${r2}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [
      { expr: `${-r2}`, mistakeCode: 'QUD-02' },
      { expr: `${k}`, mistakeCode: 'QUD-03' },
    ],
    defaultMistakeCode: 'QUD-02',
    conceptualNudge: {
      en: `First substitute $x = ${r1}$ into the equation to find $k$, then substitute $k$ back and factorize the equation to get the other root.`,
      zh: `先將 $x = ${r1}$ 代入方程求出常數 $k$，再把 $k$ 代回原方程並作因式分解求另一根。`,
    },
    checkpointPrompt: {
      en: `Substituting $x = ${r1}$ gives $(${r1})^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}(${r1}) + k = 0 \\Rightarrow k = ${k}$. Now solve $${formatPoly([1, b, k], 'x')} = 0$.`,
      zh: `代入 $x = ${r1}$ 得 $k = ${k}$，原方程即 $${formatPoly([1, b, k], 'x')} = 0$。因式分解求另一個根！`,
    },
    workedSteps: [
      {
        en: `Substitute $x = ${r1}$: $(${r1})^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}(${r1}) + k = 0 \\Rightarrow k = ${k}$.`,
        zh: `代入 $x = ${r1}$ 求得 $k = ${k}$。`,
      },
      {
        en: `Rewrite and factorize: $${formatPoly([1, b, k], 'x')} = 0 \\Rightarrow ${formatLinearFactor(1, -r1, 'x')}${formatLinearFactor(1, -r2, 'x')} = 0$.`,
        zh: `代回並分解：$${formatLinearFactor(1, -r1, 'x')}${formatLinearFactor(1, -r2, 'x')} = 0$。`,
      },
      {
        en: `Therefore the other root is $x = ${r2}$.`,
        zh: `因此另一個根為 $x = ${r2}$。`,
      },
    ],
  };
}

function tier5(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // HKDSE Rectangle area word problem with domain check x > 0
    const width = randInt(4, 11, rng);
    const diff = randInt(2, 6, rng);
    const area = width * (width + diff);
    const negRoot = -(width + diff);

    return {
      id: `qud-t5-rect-${width}-${diff}`,
      templateId: 'qud-t5-rectangle-area',
      seedKey: `qud-t5-rect:${width}:${diff}`,
      nodeId: 'quadratic_equations',
      tier: 5,
      format,
      topicTag: { en: 'HKDSE Area Modeling', zh: 'HKDSE 面積建模應用題' },
      prompt: {
        en: `A rectangular garden has width $x\\text{ m}$ and length $(x + ${diff})\\text{ m}$. If its area is $${area}\\text{ m}^2$, find the value of $x$.`,
        zh: `一個長方形花園的闊度為 $x\\text{ m}$，長度為 $(x + ${diff})\\text{ m}$。若花園面積為 $${area}\\text{ m}^2$，求 $x$ 的值。`,
      },
      inputPlaceholder: { en: `e.g. ${width}`, zh: `例如 ${width}` },
      options: buildMcOptions(
        `${width}`,
        [
          { latex: `${width} \\text{ or } ${negRoot}`, mistakeCode: 'QUD-05' },
          { latex: `${width + diff}`, mistakeCode: 'QUD-05' },
          { latex: `${Math.round(area / 2) - diff}`, mistakeCode: 'QUD-03' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${width}`,
      canonicalLatex: `${width}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [
        { expr: `${width + diff}`, mistakeCode: 'QUD-05' },
        { expr: `${negRoot}`, mistakeCode: 'QUD-05' },
      ],
      defaultMistakeCode: 'QUD-05',
      conceptualNudge: {
        en: 'Form the area equation $x(x + d) = A$, rearrange to $= 0$, solve, and remember to reject any negative length!',
        zh: '按「長 $\\times$ 闊 $=$ 面積」列出二次方程，化為標準式求解，並捨去不合理的負數長度！',
      },
      checkpointPrompt: {
        en: `From $x^2 + ${diff}x - ${area} = 0$, you get $(x - ${width})(x + ${width + diff}) = 0$. Since width $x > 0$, which root is valid?`,
        zh: `由 $x^2 + ${diff}x - ${area} = 0$ 得 $(x - ${width})(x + ${width + diff}) = 0$。因闊度 $x > 0$，應保留哪個根？`,
      },
      workedSteps: [
        {
          en: `Area equation: $x(x + ${diff}) = ${area} \\Rightarrow x^2 + ${diff}x - ${area} = 0$.`,
          zh: `依面積列式：$x(x + ${diff}) = ${area} \\Rightarrow x^2 + ${diff}x - ${area} = 0$。`,
        },
        {
          en: `Factorize: $(x - ${width})(x + ${width + diff}) = 0 \\Rightarrow x = ${width}$ or $x = ${negRoot}$ (rejected since $x > 0$).`,
          zh: `因式分解：$(x - ${width})(x + ${width + diff}) = 0$，解得 $x = ${width}$ 或 $x = ${negRoot}$（因 $x > 0$ 而捨去）。`,
        },
        {
          en: `Hence $x = ${width}$.`,
          zh: `因此 $x = ${width}$。`,
        },
      ],
    };
  }

  // Variant 1: Right-angled triangle Pythagoras word problem
  const triples: Array<[number, number, number]> = [
    [3, 4, 5],
    [6, 8, 10],
    [5, 12, 13],
    [9, 12, 15],
    [8, 15, 17],
    [12, 16, 20],
    [7, 24, 25],
  ];
  const [a, b, c] = pick(triples, rng);
  const d1 = b - a;
  const d2 = c - a;

  return {
    id: `qud-t5-pyth-${a}-${b}-${c}`,
    templateId: 'qud-t5-pythagoras',
    seedKey: `qud-t5-pyth:${a}:${b}:${c}`,
    nodeId: 'quadratic_equations',
    tier: 5,
    format,
    topicTag: { en: 'HKDSE Pythagoras Quadratic', zh: 'HKDSE 畢氏定理二次方程' },
    prompt: {
      en: `The three sides of a right-angled triangle are $x\\text{ cm}$, $(x + ${d1})\\text{ cm}$, and $(x + ${d2})\\text{ cm}$ (where $x + ${d2}$ is the hypotenuse). Find the value of $x$.`,
      zh: `一個直角三角形的三條邊長分別為 $x\\text{ cm}$、$(x + ${d1})\\text{ cm}$ 及 $(x + ${d2})\\text{ cm}$（其中 $x + ${d2}$ 為斜邊）。求 $x$ 的值。`,
    },
    inputPlaceholder: { en: `e.g. ${a}`, zh: `例如 ${a}` },
    options: buildMcOptions(
      `${a}`,
      [
        { latex: `${b}`, mistakeCode: 'QUD-05' },
        { latex: `${c}`, mistakeCode: 'QUD-05' },
        { latex: `${Math.max(1, a - 2)}`, mistakeCode: 'QUD-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${a}`,
    canonicalLatex: `${a}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [{ expr: `${b}`, mistakeCode: 'QUD-05' }],
    defaultMistakeCode: 'QUD-05',
    conceptualNudge: {
      en: `Apply Pythagoras' theorem: $x^2 + (x + ${d1})^2 = (x + ${d2})^2$. Expand carefully using $(A + B)^2 = A^2 + 2AB + B^2$!`,
      zh: `套用畢氏定理：$x^2 + (x + ${d1})^2 = (x + ${d2})^2$，展開時緊記保留中項 $2AB$！`,
    },
    checkpointPrompt: {
      en: `Simplifying gives $x^2 + ${2 * (d1 - d2)}x + ${d1 * d1 - d2 * d2} = 0$. Factorize and reject the non-positive root since $x > 0$.`,
      zh: `化簡後得 $${formatPoly([1, 2 * (d1 - d2), d1 * d1 - d2 * d2], 'x')} = 0$，因式分解並保留正數根 $x > 0$。`,
    },
    workedSteps: [
      {
        en: `By Pythagoras' theorem: $x^2 + (x + ${d1})^2 = (x + ${d2})^2$.`,
        zh: `由畢氏定理：$x^2 + (x + ${d1})^2 = (x + ${d2})^2$。`,
      },
      {
        en: `Expand and simplify: $${formatPoly([1, 2 * (d1 - d2), d1 * d1 - d2 * d2], 'x')} = 0$.`,
        zh: `展開並移項化簡：$${formatPoly([1, 2 * (d1 - d2), d1 * d1 - d2 * d2], 'x')} = 0$。`,
      },
      {
        en: `Factorizing and rejecting $x \\le 0$ gives $x = ${a}$.`,
        zh: `因式分解並捨去 $x \\le 0$ 的解，得 $x = ${a}$。`,
      },
    ],
  };
}

export function generateQuadraticEquationsQuestion(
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
