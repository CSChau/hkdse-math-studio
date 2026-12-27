import type { QuestionFormat, QuestionSpec, StatementItem, Tier } from '../../types';
import {
  buildMcOptions,
  formatPoly,
  pick,
  randInt,
  type Rng,
} from '../mathUtils';

function tier1(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Evaluate f(-a) for quadratic f(x) = px^2 + qx + r (catches FUN-01 negative bracket error)
    const p = randInt(1, 3, rng);
    const q = pick([-4, -3, -2, 2, 3, 4] as const, rng);
    const r = randInt(-6, 7, rng);
    const a = randInt(2, 5, rng);
    const xVal = -a;
    const ans = p * xVal * xVal + q * xVal + r;
    const wrongNoBracket = -p * a * a + q * xVal + r;
    const wrongPosInput = p * a * a + q * a + r;
    const wrongAlt = ans + 2 * p;
    const poly = formatPoly([p, q, r], 'x');

    return {
      id: `fun-t1-eval-${p}-${q}-${r}-${a}`,
      templateId: 'fun-t1-negative-eval',
      seedKey: `fun-t1-eval:${p}:${q}:${r}:${a}`,
      nodeId: 'functions_graphs',
      tier: 1,
      format,
      topicTag: { en: 'Function Evaluation', zh: '函數代入求值' },
      prompt: {
        en: `Let $f(x) = ${poly}$. Find the value of $f(${xVal})$.`,
        zh: `設 $f(x) = ${poly}$，求 $f(${xVal})$ 的值。`,
      },
      inputPlaceholder: { en: `e.g. ${ans}`, zh: `例如 ${ans}` },
      options: buildMcOptions(
        `${ans}`,
        [
          { latex: `${wrongNoBracket}`, mistakeCode: 'FUN-01' },
          { latex: `${wrongPosInput}`, mistakeCode: 'FUN-01' },
          { latex: `${wrongAlt}`, mistakeCode: 'FUN-01' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${ans}`,
      canonicalLatex: `${ans}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [
        { expr: `${wrongNoBracket}`, mistakeCode: 'FUN-01' },
        { expr: `${wrongPosInput}`, mistakeCode: 'FUN-01' },
      ],
      defaultMistakeCode: 'FUN-01',
      conceptualNudge: {
        en: `Substitute $x = ${xVal}$ using parentheses around every negative input: $(${xVal})^2 = ${a * a}$, NOT $-${a * a}$.`,
        zh: `代入負數 $x = ${xVal}$ 時務必加上括號：$(${xVal})^2 = ${a * a}$，切勿算成 $-${a * a}$。`,
      },
      checkpointPrompt: {
        en: `Check each term: $${p}(${xVal})^2 = ${p * a * a}$, $${q}(${xVal}) = ${q * xVal}$, and constant $${r}$. Sum all three carefully.`,
        zh: `逐項核對：$${p}(${xVal})^2 = ${p * a * a}$，一次項 $${q}(${xVal}) = ${q * xVal}$，再加上常數項 $${r}$。`,
      },
      workedSteps: [
        {
          en: `Substitute $x = ${xVal}$ with brackets: $f(${xVal}) = ${p}(${xVal})^2 ${q >= 0 ? '+' : '-'} ${Math.abs(q)}(${xVal}) ${r >= 0 ? `+ ${r}` : `- ${Math.abs(r)}`}$.`,
          zh: `帶括號代入 $x = ${xVal}$：$f(${xVal}) = ${p}(${xVal})^2 ${q >= 0 ? '+' : '-'} ${Math.abs(q)}(${xVal}) ${r >= 0 ? `+ ${r}` : `- ${Math.abs(r)}`}$。`,
        },
        {
          en: `Evaluate: $${p * a * a} ${q * xVal >= 0 ? `+ ${q * xVal}` : `- ${Math.abs(q * xVal)}`} ${r >= 0 ? `+ ${r}` : `- ${Math.abs(r)}`} = ${ans}$.`,
          zh: `運算得 $f(${xVal}) = ${ans}$。`,
        },
      ],
    };
  }

  // Variant 1: y-intercept of a quadratic graph y = ax^2 + bx + c
  const a = pick([-3, -2, -1, 1, 2, 3] as const, rng);
  const b = pick([-7, -5, -4, -2, 2, 3, 5, 6] as const, rng);
  const c = pick([-9, -8, -6, -4, -3, 3, 4, 6, 7, 9].filter((v) => v !== a && v !== b), rng);
  const poly = formatPoly([a, b, c], 'x');

  return {
    id: `fun-t1-yint-${a}-${b}-${c}`,
    templateId: 'fun-t1-y-intercept',
    seedKey: `fun-t1-yint:${a}:${b}:${c}`,
    nodeId: 'functions_graphs',
    tier: 1,
    format,
    topicTag: { en: 'Quadratic Graph Intercepts', zh: '二次圖像 y 截距' },
    prompt: {
      en: `Find the **$y$-intercept** of the graph of $y = ${poly}$.`,
      zh: `求二次函數圖像 $y = ${poly}$ 的 **$y$ 截距**。`,
    },
    inputPlaceholder: { en: `e.g. ${c}`, zh: `例如 ${c}` },
    options: buildMcOptions(
      `${c}`,
      [
        { latex: `${b}`, mistakeCode: 'FUN-03' },
        { latex: `${a}`, mistakeCode: 'FUN-03' },
        { latex: `${-c}`, mistakeCode: 'FUN-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${c}`,
    canonicalLatex: `${c}`,
    requiredForm: 'simplified_numeric',
    wrongPatterns: [
      { expr: `${b}`, mistakeCode: 'FUN-03' },
      { expr: `${-c}`, mistakeCode: 'FUN-03' },
    ],
    defaultMistakeCode: 'FUN-03',
    conceptualNudge: {
      en: 'Every point on the $y$-axis has $x = 0$. Substitute $x = 0$ into the equation of the graph.',
      zh: '$y$ 軸上每一點的 $x$ 坐標皆為 $0$。試將 $x = 0$ 代入函數方程。',
    },
    checkpointPrompt: {
      en: `When $x = 0$, both $${a}x^2$ and $${b}x$ vanish, leaving only the constant term.`,
      zh: `當 $x = 0$ 時，$x^2$ 項與 $x$ 項均變為 $0$，只剩下常數項。`,
    },
    workedSteps: [
      {
        en: `Set $x = 0$: $y = ${a}(0)^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}(0) ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = ${c}$.`,
        zh: `代入 $x = 0$，得 $y = ${c}$。`,
      },
      {
        en: `Therefore the $y$-intercept is $${c}$.`,
        zh: `因此 $y$ 截距為 $${c}$。`,
      },
    ],
  };
}

function tier2(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 2, rng);

  if (variant === 0) {
    // Find unknown constant k given f(x) = ax^2 + kx + c and f(m) = v
    const a = pick([1, 2, -1] as const, rng);
    const k = pick([-5, -4, -3, -2, 2, 3, 4, 5, 6] as const, rng);
    const c = randInt(-6, 8, rng);
    const m = pick([-3, -2, 2, 3, 4] as const, rng);
    const val = a * m * m + k * m + c;
    const ax2 = a === 1 ? 'x^2' : a === -1 ? '-x^2' : `${a}x^2`;
    const cPart = c === 0 ? '' : c > 0 ? ` + ${c}` : ` - ${Math.abs(c)}`;
    const fnLatex = `f(x) = ${ax2} + kx${cPart}`;
    const wrongSign = -k;
    const wrongNoBracket = Math.round((val + a * m * m - c) / m);

    return {
      id: `fun-t2-const-${a}-${k}-${c}-${m}`,
      templateId: 'fun-t2-find-k',
      seedKey: `fun-t2-const:${a}:${k}:${c}:${m}`,
      nodeId: 'functions_graphs',
      tier: 2,
      format,
      topicTag: { en: 'Solving for Function Constants', zh: '求函數未知常數' },
      prompt: {
        en: `Let $${fnLatex}$, where $k$ is a constant. If $f(${m}) = ${val}$, find the value of $k$.`,
        zh: `設 $${fnLatex}$，其中 $k$ 為常數。若 $f(${m}) = ${val}$，求 $k$ 的值。`,
      },
      inputPlaceholder: { en: `e.g. ${k}`, zh: `例如 ${k}` },
      options: buildMcOptions(
        `${k}`,
        [
          { latex: `${wrongSign}`, mistakeCode: 'FUN-01' },
          { latex: `${wrongNoBracket !== k ? wrongNoBracket : k + 2}`, mistakeCode: 'FUN-01' },
          { latex: `${k - 2}`, mistakeCode: 'FUN-01' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${k}`,
      canonicalLatex: `${k}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [{ expr: `${wrongSign}`, mistakeCode: 'FUN-01' }],
      defaultMistakeCode: 'FUN-01',
      conceptualNudge: {
        en: `Replace $x$ by $${m}$ in $f(x)$ and set the result equal to $${val}$ to form a linear equation in $k$.`,
        zh: `把 $x = ${m}$ 代入 $f(x)$ 並令其等於 $${val}$，解出常數 $k$。`,
      },
      checkpointPrompt: {
        en: `You obtain $${a}(${m})^2 + ${m}k${cPart} = ${val}$, i.e. $${a * m * m + c} + ${m}k = ${val}$.`,
        zh: `代入後得 $${a * m * m + c} + ${m}k = ${val}$，移項再除以 $${m}$ 即可得 $k$。`,
      },
      workedSteps: [
        {
          en: `Substitute $x = ${m}$: $${a}(${m})^2 + k(${m})${cPart} = ${val}$.`,
          zh: `代入 $x = ${m}$：$${a}(${m})^2 + k(${m})${cPart} = ${val}$。`,
        },
        {
          en: `Simplify: $${m}k = ${val - a * m * m - c} \\Rightarrow k = ${k}$.`,
          zh: `化簡並求解：$${m}k = ${val - a * m * m - c} \\Rightarrow k = ${k}$。`,
        },
      ],
    };
  }

  if (variant === 1) {
    // Find x-intercepts of y = x^2 + bx + c
    const r1 = pick([-6, -5, -4, -3, -2, -1, 1, 2, 3, 4] as const, rng);
    const r2 = pick([-5, -4, -3, -1, 1, 2, 3, 4, 5, 6].filter((v) => v !== r1 && v !== -r1), rng);
    const b = -(r1 + r2);
    const c = r1 * r2;
    const poly = formatPoly([1, b, c], 'x');
    const [lo, hi] = r1 < r2 ? [r1, r2] : [r2, r1];
    const correctLatex = `${lo} \\text{ and } ${hi}`;

    return {
      id: `fun-t2-xint-${lo}-${hi}`,
      templateId: 'fun-t2-x-intercepts',
      seedKey: `fun-t2-xint:${lo}:${hi}`,
      nodeId: 'functions_graphs',
      tier: 2,
      format,
      topicTag: { en: 'x-Intercepts of Quadratic Graph', zh: '二次圖像 x 截距' },
      prompt: {
        en: `Find the **$x$-intercepts** of the graph of $y = ${poly}$.`,
        zh: `求二次函數圖像 $y = ${poly}$ 的 **$x$ 截距**。`,
      },
      inputPlaceholder: { en: `e.g. ${lo}, ${hi}`, zh: `例如 ${lo}, ${hi}` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `${-hi} \\text{ and } ${-lo}`, mistakeCode: 'FUN-03' },
          { latex: `${c}`, mistakeCode: 'FUN-03' },
          { latex: `${lo} \\text{ and } ${-hi}`, mistakeCode: 'FUN-03' },
        ],
        rng
      ),
      answerType: 'roots_set',
      canonicalAnswer: `${lo}, ${hi}`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'FUN-03',
      conceptualNudge: {
        en: 'To find $x$-intercepts, set $y = 0$ (NOT $x = 0$) and solve the resulting quadratic equation!',
        zh: '求 $x$ 截距要設 $y = 0$（切勿代 $x = 0$），再解對應的一元二次方程。',
      },
      checkpointPrompt: {
        en: `Setting $y = 0$ gives $${poly} = 0$. Factorize to find both $x$-intercepts.`,
        zh: `設 $y = 0$ 得 $${poly} = 0$，因式分解即可找出兩個 $x$ 截距。`,
      },
      workedSteps: [
        {
          en: `Set $y = 0$: $${poly} = 0$.`,
          zh: `令 $y = 0$：$${poly} = 0$。`,
        },
        {
          en: `Factorize and solve: $x = ${lo}$ or $x = ${hi}$. Thus the $x$-intercepts are $${lo}$ and $${hi}$.`,
          zh: `因式分解解得 $x = ${lo}$ 或 $x = ${hi}$，故 $x$ 截距為 $${lo}$ 及 $${hi}$。`,
        },
      ],
    };
  }

  // Variant 2: HKDSE Paper 2 Symmetric Evaluation f(a) - f(-a) with constant k canceling!
  const p = randInt(1, 4, rng);
  const q = pick([-6, -5, -4, -3, -2, 2, 3, 4, 5, 6] as const, rng);
  const a = randInt(2, 5, rng);
  const ans = 2 * q * a;
  const wrongQuad = 2 * p * a * a;
  const fnLatex = `${formatPoly([p, q, 0], 'x')} + k`;

  return {
    id: `fun-t2-symcan-${p}-${q}-${a}`,
    templateId: 'fun-t2-symmetric-cancel',
    seedKey: `fun-t2-symcan:${p}:${q}:${a}`,
    nodeId: 'functions_graphs',
    tier: 2,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Function Cancellation', zh: 'HKDSE 卷二・對稱函數抵消' },
    prompt: {
      en: `Let $k$ be a constant. If $f(x) = ${fnLatex}$, then $f(${a}) - f(-${a}) =$`,
      zh: `設 $k$ 為常數。若 $f(x) = ${fnLatex}$，則 $f(${a}) - f(-${a}) =$`,
    },
    inputPlaceholder: { en: `e.g. ${ans}`, zh: `例如 ${ans}` },
    options: buildMcOptions(
      `${ans}`,
      [
        { latex: '0', mistakeCode: 'FUN-01' },
        { latex: `${wrongQuad !== ans ? wrongQuad : -ans}`, mistakeCode: 'FUN-01' },
        { latex: '2k', mistakeCode: 'FUN-05' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${ans}`,
    canonicalLatex: `${ans}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'FUN-01',
    conceptualNudge: {
      en: `Write out BOTH $f(${a})$ and $f(-${a})$ with brackets. Notice that $(-${a})^2 = ${a * a}$ and $+k$ cancel cleanly when subtracting!`,
      zh: `分別用括號寫出 $f(${a})$ 與 $f(-${a})$：留意 $(-${a})^2 = ${a * a}$ 及常數 $+k$ 在相減時會完全抵消！`,
    },
    checkpointPrompt: {
      en: `$f(${a}) = ${p * a * a} ${q * a >= 0 ? `+ ${q * a}` : `- ${Math.abs(q * a)}`} + k$ and $f(-${a}) = ${p * a * a} ${-q * a >= 0 ? `+ ${-q * a}` : `- ${Math.abs(q * a)}`} + k$. Watch the double negative when subtracting!`,
      zh: `相減時得 $(${q * a}) - (${-q * a})$，注意負負得正！`,
    },
    workedSteps: [
      {
        en: `$f(${a}) = ${p}(${a})^2 ${q >= 0 ? '+' : '-'} ${Math.abs(q)}(${a}) + k = ${p * a * a} ${q * a >= 0 ? `+ ${q * a}` : `- ${Math.abs(q * a)}`} + k$.`,
        zh: `$f(${a}) = ${p * a * a} ${q * a >= 0 ? `+ ${q * a}` : `- ${Math.abs(q * a)}`} + k$。`,
      },
      {
        en: `$f(-${a}) = ${p}(-${a})^2 ${q >= 0 ? '+' : '-'} ${Math.abs(q)}(-${a}) + k = ${p * a * a} ${-q * a >= 0 ? `+ ${-q * a}` : `- ${Math.abs(q * a)}`} + k$.`,
        zh: `$f(-${a}) = ${p * a * a} ${-q * a >= 0 ? `+ ${-q * a}` : `- ${Math.abs(q * a)}`} + k$。`,
      },
      {
        en: `Subtracting gives $f(${a}) - f(-${a}) = (${q * a}) - (${-q * a}) = ${ans}$.`,
        zh: `兩式相減得 $f(${a}) - f(-${a}) = ${ans}$。`,
      },
    ],
  };
}

function tier3(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 2, rng);

  if (variant === 0) {
    // Read vertex (h, k) directly from GIVEN vertex form y = a(x - h)^2 + k (Foundation!)
    const a = pick([-3, -2, -1, 1, 2, 3] as const, rng);
    const h = pick([-7, -6, -5, -4, -3, -2, 2, 3, 4, 5, 6, 7] as const, rng);
    const k = pick([-9, -7, -5, -4, -3, -2, 2, 3, 4, 6, 8, 9] as const, rng);
    const aStr = a === 1 ? '' : a === -1 ? '-' : `${a}`;
    const inside = h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`;
    const kStr = k > 0 ? `+ ${k}` : `- ${Math.abs(k)}`;
    const eqLatex = `y = ${aStr}(${inside})^2 ${kStr}`;
    const correctLatex = `(${h}, ${k})`;

    return {
      id: `fun-t3-vtx-${a}-${h}-${k}`,
      templateId: 'fun-t3-vertex-form',
      seedKey: `fun-t3-vtx:${a}:${h}:${k}`,
      nodeId: 'functions_graphs',
      tier: 3,
      format,
      topicTag: { en: 'Vertex Form Reading', zh: '頂點式判讀頂點坐標' },
      prompt: {
        en: `Find the **coordinates of the vertex** of the graph of $${eqLatex}$.`,
        zh: `求拋物線 $${eqLatex}$ 的**頂點坐標**。`,
      },
      inputPlaceholder: { en: `e.g. (${h}, ${k})`, zh: `例如 (${h}, ${k})` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `(${-h}, ${k})`, mistakeCode: 'FUN-02' },
          { latex: `(${h}, ${-k})`, mistakeCode: 'FUN-02' },
          { latex: `(${-h}, ${-k})`, mistakeCode: 'FUN-02' },
        ],
        rng
      ),
      answerType: 'coordinate',
      canonicalAnswer: `(${h}, ${k})`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'FUN-02',
      conceptualNudge: {
        en: 'Compare with standard vertex form $y = a(x - h)^2 + k$. The vertex is $(h, k)$—check which $x$ makes the squared bracket zero!',
        zh: '對照標準頂點式 $y = a(x - h)^2 + k$：哪個 $x$ 值令平方括號等於 $0$？那就是頂點的 $x$ 坐標！',
      },
      checkpointPrompt: {
        en: `Setting $${inside} = 0$ gives $x = ${h}$, and when the square is $0$, $y = ${k}$.`,
        zh: `令 $${inside} = 0$ 得 $x = ${h}$；此時 $y = ${k}$，故頂點為 $(${h}, ${k})$。`,
      },
      workedSteps: [
        {
          en: `Match $${eqLatex}$ to $y = a(x - h)^2 + k$: $h = ${h}$ and $k = ${k}$.`,
          zh: `對照 $y = a(x - h)^2 + k$：括號內零點為 $h = ${h}$，外常數為 $k = ${k}$。`,
        },
        {
          en: `Therefore the vertex is $${correctLatex}$.`,
          zh: `因此頂點坐標為 $${correctLatex}$。`,
        },
      ],
    };
  }

  if (variant === 1) {
    // Maximum / Minimum value from vertex form y = a(x - h)^2 + k
    const opensDown = randInt(0, 1, rng) === 0;
    const a = opensDown ? pick([-4, -3, -2, -1] as const, rng) : pick([1, 2, 3, 4] as const, rng);
    const h = pick([-6, -4, -3, -2, 2, 3, 5, 6] as const, rng);
    const k = pick([-8, -5, -3, 4, 7, 9, 11].filter((v) => v !== h && v !== -h), rng);
    const aStr = a === 1 ? '' : a === -1 ? '-' : `${a}`;
    const inside = h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`;
    const kStr = k > 0 ? `+ ${k}` : `- ${Math.abs(k)}`;
    const eqLatex = `y = ${aStr}(${inside})^2 ${kStr}`;
    const extEn = opensDown ? 'maximum' : 'minimum';
    const extZh = opensDown ? '極大值' : '極小值';

    return {
      id: `fun-t3-ext-${a}-${h}-${k}`,
      templateId: 'fun-t3-extremum',
      seedKey: `fun-t3-ext:${a}:${h}:${k}`,
      nodeId: 'functions_graphs',
      tier: 3,
      format,
      topicTag: { en: 'Maximum & Minimum Values', zh: '二次函數極大與極小值' },
      prompt: {
        en: `Find the **${extEn} value** of the quadratic function $${eqLatex}$.`,
        zh: `求二次函數 $${eqLatex}$ 的**${extZh}**。`,
      },
      inputPlaceholder: { en: `e.g. ${k}`, zh: `例如 ${k}` },
      options: buildMcOptions(
        `${k}`,
        [
          { latex: `${h}`, mistakeCode: 'FUN-04' },
          { latex: `${-k}`, mistakeCode: 'FUN-02' },
          { latex: `${a}`, mistakeCode: 'FUN-04' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${k}`,
      canonicalLatex: `${k}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [
        { expr: `${h}`, mistakeCode: 'FUN-04' },
        { expr: `${-k}`, mistakeCode: 'FUN-02' },
      ],
      defaultMistakeCode: 'FUN-04',
      conceptualNudge: {
        en: `Because $(${inside})^2 \\ge 0$ for all real $x$, the ${extEn} value of $y$ occurs when $(${inside})^2 = 0$. Remember: the ${extEn} value is the $y$-value, not $x$!`,
        zh: `由於對所有實數 $x$ 皆有 $(${inside})^2 \\ge 0$，當平方項等於 $0$ 時便取得${extZh}。記住極值是指 $y$ 值而非 $x$ 值！`,
      },
      checkpointPrompt: {
        en: `Here $a = ${a} ${opensDown ? '< 0' : '> 0'}$, so the vertex $(${h}, ${k})$ gives a ${extEn} value of $y = ${k}$.`,
        zh: `這裡 $a = ${a} ${opensDown ? '< 0' : '> 0'}$，頂點為 $(${h}, ${k})$，故${extZh}是 $y = ${k}$。`,
      },
      workedSteps: [
        {
          en: `Since $a = ${a} ${opensDown ? '< 0' : '> 0'}$, the parabola opens ${opensDown ? 'downward' : 'upward'} with vertex $(${h}, ${k})$.`,
          zh: `因 $a = ${a} ${opensDown ? '< 0' : '> 0'}$，拋物線開口向${opensDown ? '下' : '上'}，頂點為 $(${h}, ${k})$。`,
        },
        {
          en: `Hence the ${extEn} value of $y$ is $${k}$.`,
          zh: `因此${extZh}為 $${k}$。`,
        },
      ],
    };
  }

  // Variant 2: HKDSE Paper 2 SVG Parabola — Signs of constants in y = a(x + b)^2 OR y = ax^2 + bx + c
  const useVertexForm = randInt(0, 1, rng) === 0;
  if (useVertexForm) {
    // y = a(x + b)^2 touching x-axis at (-b, 0)
    const aPos = randInt(0, 1, rng) === 0;
    const vertexRight = randInt(0, 1, rng) === 0;
    const a = aPos ? 0.65 : -0.65;
    const h = vertexRight ? 2.2 : -2.2;
    const bPos = !vertexRight; // vertex x = -b => if vertex > 0, b < 0; if vertex < 0, b > 0!
    const keySign = (pos: boolean) => (pos ? '>' : '<');
    const mkPair = (p1: boolean, p2: boolean) => ({
      latex: `a ${keySign(p1)} 0 \\text{ and } b ${keySign(p2)} 0`,
      label: {
        en: `$a ${keySign(p1)} 0$ and $b ${keySign(p2)} 0$`,
        zh: `$a ${keySign(p1)} 0$ 及 $b ${keySign(p2)} 0$`,
      },
    });
    const correct = mkPair(aPos, bPos);

    return {
      id: `fun-t3-svgab-${aPos ? 'p' : 'n'}-${bPos ? 'p' : 'n'}`,
      templateId: 'fun-t3-svg-ab-signs',
      seedKey: `fun-t3-svgab:${aPos}:${bPos}`,
      nodeId: 'functions_graphs',
      tier: 3,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Quadratic Graph Signs', zh: 'HKDSE 卷二・二次圖像常數正負' },
      prompt: {
        en: 'The figure shows the graph of $y = a(x + b)^2$, where $a$ and $b$ are constants. Which of the following is true?',
        zh: '圖中所示為 $y = a(x + b)^2$ 的圖像，其中 $a$ 及 $b$ 均為常數。下列何者正確？',
      },
      diagram: {
        kind: 'quadratic_parabola',
        a,
        h,
        k: 0,
        equationLatex: 'y = a(x + b)^2',
        hideNumericTicks: true,
        showVertex: true,
        vertexLabel: '',
      },
      options: buildMcOptions(
        correct.latex,
        [
          { ...mkPair(aPos, !bPos), mistakeCode: 'FUN-02' },
          { ...mkPair(!aPos, bPos), mistakeCode: 'FUN-04' },
          { ...mkPair(!aPos, !bPos), mistakeCode: 'FUN-04' },
        ],
        rng,
        correct.label
      ),
      answerType: 'numeric',
      canonicalAnswer: `${aPos ? 1 : -1}`,
      canonicalLatex: correct.latex,
      requiredForm: 'none',
      defaultMistakeCode: 'FUN-02',
      conceptualNudge: {
        en: 'Check TWO features: (1) Opening direction tells you the sign of $a$; (2) The vertex of $y = a(x + b)^2$ is $(-b, 0)$—check which side of the $y$-axis it touches!',
        zh: '分兩步觀察圖像：（1）開口方向決定 $a$ 的正負；（2）$y = a(x + b)^2$ 的頂點是 $(-b, 0)$，看看頂點位於 $y$ 軸的左方還是右方！',
      },
      checkpointPrompt: {
        en: `The parabola opens ${aPos ? 'upwards ($a > 0$)' : 'downwards ($a < 0$)'}, and touches the $x$-axis at $x = -b ${vertexRight ? '> 0' : '< 0'}$. Therefore $b ${bPos ? '> 0' : '< 0'}$.`,
        zh: `拋物線開口向${aPos ? '上（$a > 0$）' : '下（$a < 0$）'}，頂點 $(-b, 0)$ 位於原點${vertexRight ? '右方（$-b > 0$）' : '左方（$-b < 0$）'}，故 $b ${bPos ? '> 0' : '< 0'}$。`,
      },
      workedSteps: [
        {
          en: `Since the graph opens ${aPos ? 'upwards' : 'downwards'}, $a ${keySign(aPos)} 0$.`,
          zh: `因圖像開口向${aPos ? '上' : '下'}，故 $a ${keySign(aPos)} 0$。`,
        },
        {
          en: `The $x$-coordinate of the vertex is $-b ${vertexRight ? '> 0' : '< 0'}$, hence $b ${keySign(bPos)} 0$.`,
          zh: `頂點的 $x$ 坐標為 $-b ${vertexRight ? '> 0' : '< 0'}$，因此 $b ${keySign(bPos)} 0$。`,
        },
      ],
    };
  }

  // Sub-variant B: y = ax^2 + bx + c -> deduce signs of a (opening) and c (y-intercept)
  const aPos = randInt(0, 1, rng) === 0;
  const cPos = randInt(0, 1, rng) === 0;
  const a = aPos ? 0.6 : -0.6;
  const h = pick([-1.8, 1.8] as const, rng);
  // Ensure f(0) = a * h^2 + k has exact sign cPos (with clear visual gap from origin!)
  const desiredYInt = cPos ? 2.2 : -2.2;
  const k = desiredYInt - a * h * h;
  const sgn = (pos: boolean) => (pos ? '>' : '<');
  const mkPair = (p1: boolean, p2: boolean) => ({
    latex: `a ${sgn(p1)} 0 \\text{ and } c ${sgn(p2)} 0`,
    label: {
      en: `$a ${sgn(p1)} 0$ and $c ${sgn(p2)} 0$`,
      zh: `$a ${sgn(p1)} 0$ 及 $c ${sgn(p2)} 0$`,
    },
  });
  const correct = mkPair(aPos, cPos);

  return {
    id: `fun-t3-svgac-${aPos ? 'p' : 'n'}-${cPos ? 'p' : 'n'}-${h > 0 ? 'r' : 'l'}`,
    templateId: 'fun-t3-svg-ac-signs',
    seedKey: `fun-t3-svgac:${aPos}:${cPos}:${h > 0}`,
    nodeId: 'functions_graphs',
    tier: 3,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Quadratic Graph Signs', zh: 'HKDSE 卷二・拋物線開口與截距' },
    prompt: {
      en: 'The figure shows the graph of $y = ax^2 + bx + c$, where $a$, $b$ and $c$ are constants. Which of the following is true?',
      zh: '圖中所示為 $y = ax^2 + bx + c$ 的圖像，其中 $a$、$b$ 及 $c$ 均為常數。下列何者正確？',
    },
    diagram: {
      kind: 'quadratic_parabola',
      a,
      h,
      k,
      equationLatex: 'y = ax^2 + bx + c',
      hideNumericTicks: true,
    },
    options: buildMcOptions(
      correct.latex,
      [
        { ...mkPair(aPos, !cPos), mistakeCode: 'FUN-03' },
        { ...mkPair(!aPos, cPos), mistakeCode: 'FUN-04' },
        { ...mkPair(!aPos, !cPos), mistakeCode: 'FUN-04' },
      ],
      rng,
      correct.label
    ),
    answerType: 'numeric',
    canonicalAnswer: `${aPos ? 1 : -1}`,
    canonicalLatex: correct.latex,
    requiredForm: 'none',
    defaultMistakeCode: 'FUN-04',
    conceptualNudge: {
      en: 'Read the opening direction to get the sign of $a$, and check where the curve crosses the $y$-axis (above or below $O$) to get the sign of $c$!',
      zh: '由開口方向判斷 $a$ 的正負，再看曲線與 $y$ 軸的交點位於原點 $O$ 上方還是下方以判斷 $c$ 的正負！',
    },
    checkpointPrompt: {
      en: `Opening ${aPos ? 'upwards' : 'downwards'} gives $a ${sgn(aPos)} 0$; the $y$-intercept lies ${cPos ? 'above' : 'below'} $O$, so $c ${sgn(cPos)} 0$.`,
      zh: `開口向${aPos ? '上' : '下'}得 $a ${sgn(aPos)} 0$；$y$ 截距位於 $O$ ${cPos ? '上方' : '下方'}，故 $c ${sgn(cPos)} 0$。`,
    },
    workedSteps: [
      {
        en: `The parabola opens ${aPos ? 'upwards' : 'downwards'}, so $a ${sgn(aPos)} 0$.`,
        zh: `拋物線開口向${aPos ? '上' : '下'}，因此 $a ${sgn(aPos)} 0$。`,
      },
      {
        en: `The $y$-intercept is $c$, which is ${cPos ? 'positive (above the $x$-axis)' : 'negative (below the $x$-axis)'}, so $c ${sgn(cPos)} 0$.`,
        zh: `$y$ 截距 $c$ 位於 $x$ 軸${cPos ? '上方' : '下方'}，因此 $c ${sgn(cPos)} 0$。`,
      },
    ],
  };
}

function tier4(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 3, rng);

  if (variant === 0) {
    // Algebraic function substitution: f(x) = px^2 + qx + r -> find f(a + 1) - f(a) = 2pa + (p + q)
    const p = randInt(1, 4, rng);
    const q = pick([-5, -3, -2, 2, 3, 4, 5] as const, rng);
    const r = randInt(-6, 6, rng);
    const poly = formatPoly([p, q, r], 'x');
    const coeffA = 2 * p;
    const constTerm = p + q;
    const correctLatex = formatPoly([coeffA, constTerm], 'a');
    const correctPlain = correctLatex.replace(/\s+/g, '');

    return {
      id: `fun-t4-diff-${p}-${q}-${r}`,
      templateId: 'fun-t4-algebraic-sub',
      seedKey: `fun-t4-diff:${p}:${q}:${r}`,
      nodeId: 'functions_graphs',
      tier: 4,
      format,
      topicTag: { en: 'Algebraic Function Substitution', zh: '函數代數式代換' },
      prompt: {
        en: `Let $f(x) = ${poly}$. Simplify $f(a + 1) - f(a)$ in terms of $a$.`,
        zh: `設 $f(x) = ${poly}$，以 $a$ 表示並化簡 $f(a + 1) - f(a)$。`,
      },
      inputPlaceholder: { en: `e.g. ${correctPlain}`, zh: `例如 ${correctPlain}` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `${p + q + r}`, mistakeCode: 'FUN-05' },
          { latex: formatPoly([p, constTerm], 'a'), mistakeCode: 'FUN-05' },
          { latex: formatPoly([coeffA, q], 'a'), mistakeCode: 'FUN-05' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'expanded_polynomial',
      variables: ['a'],
      wrongPatterns: [
        { expr: `${p + q + r}`, mistakeCode: 'FUN-05' },
        { expr: `${p}a + ${constTerm}`, mistakeCode: 'FUN-05' },
      ],
      defaultMistakeCode: 'FUN-05',
      conceptualNudge: {
        en: 'Do NOT assume $f(a+1) - f(a) = f(1)$! Substitute $(a+1)$ into every $x$ of $f(x)$, expand $(a+1)^2 = a^2 + 2a + 1$, then subtract $f(a)$.',
        zh: '切勿誤以為 $f(a+1) - f(a) = f(1)$！先把 $(a+1)$ 完整代入 $f(x)$ 的每個 $x$ 並展開 $(a+1)^2$，再減去 $f(a)$。',
      },
      checkpointPrompt: {
        en: `Expanding $f(a+1)$ gives $${p}(a^2 + 2a + 1) ${q >= 0 ? '+' : '-'} ${Math.abs(q)}(a + 1) ${r >= 0 ? `+ ${r}` : `- ${Math.abs(r)}`}$. Subtract $${formatPoly([p, q, r], 'a')}$ term by term.`,
        zh: `展開 $f(a+1)$ 後減去 $f(a) = ${formatPoly([p, q, r], 'a')}$，留意 $a^2$ 項及常數 $${r}$ 會互相抵消！`,
      },
      workedSteps: [
        {
          en: `$f(a + 1) = ${p}(a + 1)^2 ${q >= 0 ? '+' : '-'} ${Math.abs(q)}(a + 1) ${r >= 0 ? `+ ${r}` : `- ${Math.abs(r)}`} = ${formatPoly([p, 2 * p + q, p + q + r], 'a')}$.`,
          zh: `展開得 $f(a + 1) = ${formatPoly([p, 2 * p + q, p + q + r], 'a')}$。`,
        },
        {
          en: `Subtract $f(a) = ${formatPoly([p, q, r], 'a')}$: $f(a + 1) - f(a) = ${correctLatex}$.`,
          zh: `減去 $f(a)$ 後化簡得 $${correctLatex}$。`,
        },
      ],
    };
  }

  if (variant === 1) {
    // Axis of symmetry & vertex from symmetric x-intercepts y = a(x - r1)(x - r2)
    const h = pick([-4, -3, -2, -1, 1, 2, 3, 4] as const, rng);
    const d = randInt(2, 5, rng);
    const r1 = h - d;
    const r2 = h + d;
    const a = pick([-1, 1, 2] as const, rng);
    const k = a * (h - r1) * (h - r2);
    const aStr = a === 1 ? '' : a === -1 ? '-' : `${a}`;
    const eqLatex = `y = ${aStr}(x ${r1 >= 0 ? `- ${r1}` : `+ ${Math.abs(r1)}`})(x ${r2 >= 0 ? `- ${r2}` : `+ ${Math.abs(r2)}`})`;
    const correctLatex = `(${h}, ${k})`;

    return {
      id: `fun-t4-sym-${a}-${h}-${d}`,
      templateId: 'fun-t4-symmetry-vertex',
      seedKey: `fun-t4-sym:${a}:${h}:${d}`,
      nodeId: 'functions_graphs',
      tier: 4,
      format,
      topicTag: { en: 'Symmetry & Vertex from Intercepts', zh: '由對稱截距求頂點' },
      prompt: {
        en: `Find the **coordinates of the vertex** of the quadratic graph $${eqLatex}$.`,
        zh: `求二次函數圖像 $${eqLatex}$ 的**頂點坐標**。`,
      },
      inputPlaceholder: { en: `e.g. (${h}, ${k})`, zh: `例如 (${h}, ${k})` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `(${-h}, ${k})`, mistakeCode: 'FUN-02' },
          { latex: `(${h}, ${-k})`, mistakeCode: 'FUN-04' },
          { latex: `(${r1}, ${r2})`, mistakeCode: 'FUN-03' },
        ],
        rng
      ),
      answerType: 'coordinate',
      canonicalAnswer: `(${h}, ${k})`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'FUN-02',
      conceptualNudge: {
        en: 'Find the two $x$-intercepts first. By symmetry of a parabola, the axis of symmetry lies halfway between the two $x$-intercepts!',
        zh: '先讀出兩個 $x$ 截距：根據拋物線對稱性，對稱軸必位於兩截距的正中點！',
      },
      checkpointPrompt: {
        en: `The $x$-intercepts are $${r1}$ and $${r2}$, so the midpoint is $x = \\frac{${r1} + (${r2})}{2} = ${h}$. Substitute $x = ${h}$ into the equation to find $y$.`,
        zh: `兩 $x$ 截距為 $${r1}$ 及 $${r2}$，中點為 $x = ${h}$。將 $x = ${h}$ 代回方程即可算出頂點 $y$ 坐標。`,
      },
      workedSteps: [
        {
          en: `The $x$-intercepts are $${r1}$ and $${r2}$. Axis of symmetry: $x = \\frac{${r1} + (${r2})}{2} = ${h}$.`,
          zh: `兩 $x$ 截距為 $${r1}$ 及 $${r2}$，對稱軸為 $x = \\frac{${r1} + (${r2})}{2} = ${h}$。`,
        },
        {
          en: `Substitute $x = ${h}$: $y = ${a}(${h} - (${r1}))(${h} - (${r2})) = ${a}(${d})(-${d}) = ${k}$.`,
          zh: `代入 $x = ${h}$ 得 $y = ${k}$。`,
        },
        {
          en: `Hence the vertex is $${correctLatex}$.`,
          zh: `因此頂點坐標為 $${correctLatex}$。`,
        },
      ],
    };
  }

  if (variant === 2) {
    // HKDSE Paper 2 Composite Quadratic Substitution: f(x) = p x^2 + q x + r -> f(2m - c)
    const p = randInt(1, 3, rng);
    const q = pick([-4, -3, -2, -1, 1, 2, 3] as const, rng);
    const r = pick([-4, -2, 1, 2, 3, 5] as const, rng);
    const c = pick([-1, 1, 2] as const, rng); // input is (2m - c)
    const poly = formatPoly([p, q, r], 'x');
    const inStr = c > 0 ? `2m - ${c}` : `2m + ${Math.abs(c)}`;

    // Expand p(4m^2 - 4cm + c^2) + q(2m - c) + r
    const c2 = 4 * p;
    const c1 = -4 * p * c + 2 * q;
    const c0 = p * c * c - q * c + r;
    const correctLatex = formatPoly([c2, c1, c0], 'm');
    const correctPlain = correctLatex.replace(/\s+/g, '');

    const wrongForgotSq2 = formatPoly([2 * p, -2 * p * c + 2 * q, c0], 'm');
    const wrongForgotCross = formatPoly([c2, 2 * q, c0], 'm');
    const wrongConst = formatPoly([c2, c1, p * c * c + q * c + r], 'm');

    return {
      id: `fun-t4-comp-${p}-${q}-${r}-${c}`,
      templateId: 'fun-t4-composite-quad',
      seedKey: `fun-t4-comp:${p}:${q}:${r}:${c}`,
      nodeId: 'functions_graphs',
      tier: 4,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Composite Substitution', zh: 'HKDSE 卷二・函數複合代換' },
      prompt: {
        en: `If $f(x) = ${poly}$, then $f(${inStr}) =$`,
        zh: `若 $f(x) = ${poly}$，則 $f(${inStr}) =$`,
      },
      inputPlaceholder: { en: `e.g. ${correctPlain}`, zh: `例如 ${correctPlain}` },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: wrongForgotSq2, mistakeCode: 'FUN-05' },
          { latex: wrongForgotCross, mistakeCode: 'FUN-05' },
          { latex: wrongConst, mistakeCode: 'FUN-01' },
        ],
        rng
      ),
      answerType: 'expression',
      canonicalAnswer: correctPlain,
      canonicalLatex: correctLatex,
      requiredForm: 'expanded_polynomial',
      variables: ['m'],
      defaultMistakeCode: 'FUN-05',
      conceptualNudge: {
        en: `Replace EVERY $x$ with $(${inStr})$, and expand $(${inStr})^2 = 4m^2 ${c > 0 ? `- ${4 * c}m` : `+ ${4 * Math.abs(c)}m`} + ${c * c}$ carefully!`,
        zh: `將原式中的每個 $x$ 都換成括號 $(${inStr})$，展開完全平方時緊記 $(2m)^2 = 4m^2$ 及中項 $2(2m)(${-c})$！`,
      },
      checkpointPrompt: {
        en: `$${p}(4m^2 ${-4 * c >= 0 ? `+ ${-4 * c}` : `- ${4 * Math.abs(c)}`}m + ${c * c}) ${q >= 0 ? '+' : '-'} ${Math.abs(q)}(${inStr}) ${r >= 0 ? `+ ${r}` : `- ${Math.abs(r)}`}$. Collect like powers of $m$.`,
        zh: `逐項展開並合併 $m^2$ 項、$m$ 項及常數項。`,
      },
      workedSteps: [
        {
          en: `Substitute $x = ${inStr}$: $f(${inStr}) = ${p}(${inStr})^2 ${q >= 0 ? '+' : '-'} ${Math.abs(q)}(${inStr}) ${r >= 0 ? `+ ${r}` : `- ${Math.abs(r)}`}$.`,
          zh: `代入 $x = ${inStr}$ 並展開平方項。`,
        },
        {
          en: `Expand and simplify: $${correctLatex}$.`,
          zh: `合併同類項得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 3: HKDSE Paper 2 SVG Horizontal Line Symmetry
  // Parabola y = f(x) meets horizontal line L at A(x1, y0) and B(x2, y0) -> Axis of symmetry x = (x1+x2)/2
  const h = pick([-3, -2, -1, 1, 2, 3, 4, 5] as const, rng);
  const halfGap = randInt(2, 4, rng);
  const x1 = h - halfGap;
  const x2 = h + halfGap;
  const opensUp = randInt(0, 1, rng) === 0;
  const a = opensUp ? 0.5 : -0.5;
  const k = opensUp ? -2.5 : 4.5;
  const y0 = Math.round((a * halfGap * halfGap + k) * 2) / 2;
  const y0Label = Number.isInteger(y0) ? `${y0}` : 'k';
  const correctLatex = `x = ${h}`;

  return {
    id: `fun-t4-hline-${h}-${halfGap}-${opensUp ? 'u' : 'd'}`,
    templateId: 'fun-t4-svg-hline-symmetry',
    seedKey: `fun-t4-hline:${h}:${halfGap}:${opensUp}`,
    nodeId: 'functions_graphs',
    tier: 4,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Horizontal-Line Symmetry', zh: 'HKDSE 卷二・水平線交點與對稱軸' },
    prompt: {
      en: `In the figure, the quadratic graph of $y = f(x)$ intersects the horizontal straight line $L$ at $A(${x1}, ${y0Label})$ and $B(${x2}, ${y0Label})$. Find the **equation of the axis of symmetry** of the graph of $y = f(x)$.`,
      zh: `圖中，二次函數 $y = f(x)$ 的圖像與水平直線 $L$ 相交於 $A(${x1}, ${y0Label})$ 及 $B(${x2}, ${y0Label})$。求 $y = f(x)$ 圖像的**對稱軸方程**。`,
    },
    diagram: {
      kind: 'quadratic_parabola',
      a,
      h,
      k,
      equationLatex: 'y = f(x)',
      hideNumericTicks: true,
      horizontalLineY: y0,
      horizontalLinePoints: [
        { x: x1, y: y0, label: `A(${x1}, ${y0Label})` },
        { x: x2, y: y0, label: `B(${x2}, ${y0Label})` },
      ],
    },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x = ${-h !== h ? -h : h + 2}`, mistakeCode: 'FUN-02' },
        { latex: `x = ${x2 - x1}`, mistakeCode: 'FUN-03' },
        { latex: `x = ${h + 1}`, mistakeCode: 'FUN-02' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${h}`,
    canonicalLatex: correctLatex,
    requiredForm: 'none',
    defaultMistakeCode: 'FUN-02',
    conceptualNudge: {
      en: 'Because $A$ and $B$ have the exact same $y$-coordinate, they are mirror images across the axis of symmetry! Take the midpoint of their $x$-coordinates.',
      zh: '由於 $A$ 與 $B$ 的 $y$ 坐標相同，兩點關於對稱軸左右對稱！計算兩點 $x$ 坐標的平均數（中點）即可。',
    },
    checkpointPrompt: {
      en: `Compute $x = \\dfrac{${x1} + (${x2})}{2}$.`,
      zh: `計算中點 $x = \\dfrac{${x1} + (${x2})}{2}$。`,
    },
    workedSteps: [
      {
        en: `Since $A(${x1}, ${y0Label})$ and $B(${x2}, ${y0Label})$ lie on the same horizontal line $L$, the axis of symmetry passes through their midpoint.`,
        zh: `因 $A$ 與 $B$ 位於同一水平線 $L$ 上，對稱軸必經過兩點的中點。`,
      },
      {
        en: `Equation of axis of symmetry: $x = \\dfrac{${x1} + (${x2})}{2} = ${h}$.`,
        zh: `對稱軸方程為 $x = \\dfrac{${x1} + (${x2})}{2} = ${h}$。`,
      },
    ],
  };
}

function tier5(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 2, rng);

  if (variant === 0) {
    // HKDSE Paper 1 & 2 Graph Area with LIVE SVG Parabola + shaded triangle ABV!
    const h = randInt(-3, 4, rng);
    const d = randInt(2, 5, rng);
    const a = pick([-1, 1] as const, rng);
    const r1 = h - d;
    const r2 = h + d;
    const poly = formatPoly([a, -2 * a * h, a * r1 * r2], 'x');
    const base = 2 * d;
    const height = d * d;
    const area = (base * height) / 2;
    const k = -a * height;

    return {
      id: `fun-t5-area-${a}-${h}-${d}`,
      templateId: 'fun-t5-parabola-triangle-area',
      seedKey: `fun-t5-area:${a}:${h}:${d}`,
      nodeId: 'functions_graphs',
      tier: 5,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Quadratic Graph Area', zh: 'HKDSE 卷二・拋物線面積綜合' },
      prompt: {
        en: `In the figure, the graph of $y = ${poly}$ cuts the $x$-axis at $A$ and $B$, and its vertex is $V$. Find the **area of $\\triangle ABV$** (in square units).`,
        zh: `圖中，二次函數圖像 $y = ${poly}$ 與 $x$ 軸交於 $A$、$B$ 兩點，其頂點為 $V$。求 **$\\triangle ABV$ 的面積**（單位：平方單位）。`,
      },
      diagram: {
        kind: 'quadratic_parabola',
        a,
        h,
        k,
        equationLatex: `y = ${poly}`,
        xIntercepts: [r1, r2],
        showVertex: true,
        vertexLabel: 'V',
        shadeTriangle: true,
      },
      inputPlaceholder: { en: `e.g. ${area}`, zh: `例如 ${area}` },
      options: buildMcOptions(
        `${area}`,
        [
          { latex: `${2 * area}`, mistakeCode: 'FUN-04' },
          { latex: `${base * d}`, mistakeCode: 'FUN-03' },
          { latex: `${Math.abs(a * r1 * r2) !== area ? Math.abs(a * r1 * r2) : area + d}`, mistakeCode: 'FUN-03' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${area}`,
      canonicalLatex: `${area}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [{ expr: `${2 * area}`, mistakeCode: 'FUN-04' }],
      defaultMistakeCode: 'FUN-03',
      conceptualNudge: {
        en: 'Find the $x$-intercepts $A$ and $B$ (distance $AB$ is the base), then use their midpoint to find the vertex height $|y_V|$, and compute $\\frac{1}{2} \\times AB \\times |y_V|$.',
        zh: '先求 $x$ 截距 $A$、$B$ 以得底長 $AB$，再用對稱中點求頂點高度 $|y_V|$，最後計算面積 $\\frac{1}{2} \\times AB \\times |y_V|$。',
      },
      checkpointPrompt: {
        en: `$x$-intercepts are $${r1}$ and $${r2}$ (so $AB = ${base}$). Midpoint $x = ${h}$ gives $|y_V| = ${height}$. Now compute $\\frac{1}{2}(${base})(${height})$.`,
        zh: `兩截距為 $${r1}$ 及 $${r2}$（故底長 $AB = ${base}$），中點 $x = ${h}$ 對應頂點高度 $|y_V| = ${height}$，再乘 $\\frac{1}{2}$！`,
      },
      workedSteps: [
        {
          en: `Set $y = 0$: $${poly} = 0 \\Rightarrow x = ${r1}$ or $x = ${r2}$, so base $AB = ${r2} - (${r1}) = ${base}$.`,
          zh: `設 $y = 0$ 解得 $x = ${r1}$ 或 $${r2}$，故底長 $AB = ${base}$。`,
        },
        {
          en: `Axis of symmetry $x = \\frac{${r1} + (${r2})}{2} = ${h}$; substituting gives $y_V = ${k}$, so height $= ${height}$.`,
          zh: `對稱軸 $x = ${h}$，代入得頂點高度 $|y_V| = ${height}$。`,
        },
        {
          en: `Area of $\\triangle ABV = \\frac{1}{2} \\times ${base} \\times ${height} = ${area}$.`,
          zh: `$\\triangle ABV$ 面積 $= \\frac{1}{2} \\times ${base} \\times ${height} = ${area}$。`,
        },
      ],
    };
  }

  if (variant === 1) {
    // Two-point quadratic fitting: f(x) = x^2 + bx + c passes through (0, c) and (r1, 0), find f(t)
    const r1 = pick([-4, -3, -2, 2, 3, 4] as const, rng);
    const r2 = pick([-5, -3, -1, 1, 3, 5].filter((v) => v !== r1 && v !== -r1), rng);
    const b = -(r1 + r2);
    const c = r1 * r2;
    const tVal = pick([-2, -1, 1, 2, 4, 5].filter((v) => v !== r1 && v !== r2 && v !== 0), rng);
    const target = tVal * tVal + b * tVal + c;

    return {
      id: `fun-t5-fit-${r1}-${r2}-${tVal}`,
      templateId: 'fun-t5-two-point-fitting',
      seedKey: `fun-t5-fit:${r1}:${r2}:${tVal}`,
      nodeId: 'functions_graphs',
      tier: 5,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Function Fitting', zh: 'HKDSE 卷二・由圖像點定函數' },
      prompt: {
        en: `The graph of $f(x) = x^2 + bx + c$ has a $y$-intercept of $${c}$ and passes through $(${r1}, 0)$. Find the value of $f(${tVal})$.`,
        zh: `函數 $f(x) = x^2 + bx + c$ 的圖像之 $y$ 截距為 $${c}$，且通過點 $(${r1}, 0)$。求 $f(${tVal})$ 的值。`,
      },
      inputPlaceholder: { en: `e.g. ${target}`, zh: `例如 ${target}` },
      options: buildMcOptions(
        `${target}`,
        [
          { latex: `${tVal * tVal - b * tVal + c}`, mistakeCode: 'FUN-01' },
          { latex: `${b}`, mistakeCode: 'FUN-03' },
          { latex: `${target + 2 * b}`, mistakeCode: 'FUN-01' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${target}`,
      canonicalLatex: `${target}`,
      requiredForm: 'simplified_numeric',
      wrongPatterns: [{ expr: `${b}`, mistakeCode: 'FUN-03' }],
      defaultMistakeCode: 'FUN-03',
      conceptualNudge: {
        en: `The $y$-intercept immediately tells you $c = ${c}$. Then use $f(${r1}) = 0$ to solve for $b$, and finally evaluate $f(${tVal})$.`,
        zh: `$y$ 截距直接給出 $c = ${c}$；再代入 $f(${r1}) = 0$ 求出 $b$，最後計算 $f(${tVal})$。`,
      },
      checkpointPrompt: {
        en: `From $(${r1})^2 + b(${r1}) + (${c}) = 0$, you get $b = ${b}$. Now evaluate $f(${tVal}) = (${tVal})^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}(${tVal}) ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`}$.`,
        zh: `代入 $(${r1}, 0)$ 解得 $b = ${b}$，再將 $x = ${tVal}$ 代入 $f(x) = ${formatPoly([1, b, c], 'x')}$ 求值。`,
      },
      workedSteps: [
        {
          en: `Since the $y$-intercept is $${c}$, $c = ${c}$.`,
          zh: `由 $y$ 截距知 $c = ${c}$。`,
        },
        {
          en: `Substitute $(${r1}, 0)$: $(${r1})^2 + ${r1}b + (${c}) = 0 \\Rightarrow b = ${b}$.`,
          zh: `代入 $(${r1}, 0)$ 解得 $b = ${b}$，故 $f(x) = ${formatPoly([1, b, c], 'x')}$。`,
        },
        {
          en: `Evaluate $f(${tVal}) = (${tVal})^2 ${b >= 0 ? '+' : '-'} ${Math.abs(b)}(${tVal}) ${c >= 0 ? `+ ${c}` : `- ${Math.abs(c)}`} = ${target}$.`,
          zh: `計算得 $f(${tVal}) = ${target}$。`,
        },
      ],
    };
  }

  // Variant 2: HKDSE Paper 2 Classic I, II, III Statement Check on y = (r1 - x)(x + r2) + c
  const r1 = randInt(2, 5, rng);
  const r2 = randInt(1, 4, rng);
  const c = randInt(3, 9, rng);
  const pattern = randInt(0, 2, rng);

  // Equation: y = (r1 - x)(x + r2) + c  [opens DOWNWARDS since -x^2, y-int = r1*r2 + c, passes through (r1, c), x-int NOT -r2 and r1!]
  const eqLatex = `y = (${r1} - x)(x + ${r2}) + ${c}`;
  const x0 = 1;
  const y0 = (r1 - x0) * (x0 + r2) + c;
  const trueYInt = r1 * r2 + c;

  let statements: StatementItem[];
  let correctLabel: { en: string; zh: string };
  let correctKey: string;
  let wrongOpts: Array<{ latex: string; label: { en: string; zh: string }; mistakeCode: 'FUN-03' | 'FUN-04' | 'FUN-01' }>;
  let stepExplanation: { en: string; zh: string };

  if (pattern === 0) {
    // I (True), II (True), III (False trap: forgetting +c!)
    statements = [
      { roman: 'I', text: { en: 'The graph opens downwards.', zh: '該圖像開口向下。' } },
      { roman: 'II', text: { en: `The graph passes through $(${x0}, ${y0})$.`, zh: `該圖像通過點 $(${x0}, ${y0})$。` } },
      { roman: 'III', text: { en: `The $x$-intercepts of the graph are $-${r2}$ and $${r1}$.`, zh: `該圖像的 $x$ 截距為 $-${r2}$ 及 $${r1}$。` } },
    ];
    correctKey = '\\text{I and II only}';
    correctLabel = { en: 'I and II only', zh: '只有 I 及 II' };
    wrongOpts = [
      { latex: '\\text{I only}', label: { en: 'I only', zh: '只有 I' }, mistakeCode: 'FUN-01' },
      { latex: '\\text{I and III only}', label: { en: 'I and III only', zh: '只有 I 及 III' }, mistakeCode: 'FUN-03' },
      { latex: '\\text{II and III only}', label: { en: 'II and III only', zh: '只有 II 及 III' }, mistakeCode: 'FUN-04' },
    ];
    stepExplanation = {
      en: `I is true (coefficient of $x^2$ is $-1 < 0$). II is true ($y = (${r1} - 1)(1 + ${r2}) + ${c} = ${y0}$). III is FALSE because at $x = ${r1}$, $y = ${c} \\neq 0$!`,
      zh: `I 正確（$x^2$ 係數為 $-1 < 0$）；II 正確（代入 $x = 1$ 得 $y = ${y0}$）；III 錯誤，因 $x = ${r1}$ 時 $y = ${c} \\neq 0$！`,
    };
  } else if (pattern === 1) {
    // I (True), II (False: y-int = r1*r2 missing +c), III (True: passes through (r1, c))
    statements = [
      { roman: 'I', text: { en: 'The graph opens downwards.', zh: '該圖像開口向下。' } },
      { roman: 'II', text: { en: `The $y$-intercept of the graph is $${r1 * r2}$.`, zh: `該圖像的 $y$ 截距為 $${r1 * r2}$。` } },
      { roman: 'III', text: { en: `The graph passes through $(${r1}, ${c})$.`, zh: `該圖像通過點 $(${r1}, ${c})$。` } },
    ];
    correctKey = '\\text{I and III only}';
    correctLabel = { en: 'I and III only', zh: '只有 I 及 III' };
    wrongOpts = [
      { latex: '\\text{I and II only}', label: { en: 'I and II only', zh: '只有 I 及 II' }, mistakeCode: 'FUN-03' },
      { latex: '\\text{II and III only}', label: { en: 'II and III only', zh: '只有 II 及 III' }, mistakeCode: 'FUN-04' },
      { latex: '\\text{I, II and III}', label: { en: 'I, II and III', zh: 'I、II 及 III' }, mistakeCode: 'FUN-03' },
    ];
    stepExplanation = {
      en: `I is true ($x^2$ coefficient is $-1 < 0$). II is FALSE because setting $x = 0$ gives $y = ${r1}(${r2}) + ${c} = ${trueYInt}$. III is true because at $x = ${r1}$, $y = 0 + ${c} = ${c}$.`,
      zh: `I 正確；II 錯誤（代 $x = 0$ 得 $y$ 截距為 $${r1 * r2} + ${c} = ${trueYInt}$）；III 正確（代 $x = ${r1}$ 得 $y = ${c}$）。`,
    };
  } else {
    // I (True), II (False: y-int = c), III (False: x-int = -r2, r1) -> I only!
    statements = [
      { roman: 'I', text: { en: 'The graph opens downwards.', zh: '該圖像開口向下。' } },
      { roman: 'II', text: { en: `The $y$-intercept of the graph is $${c}$.`, zh: `該圖像的 $y$ 截距為 $${c}$。` } },
      { roman: 'III', text: { en: `The $x$-intercepts of the graph are $-${r2}$ and $${r1}$.`, zh: `該圖像的 $x$ 截距為 $-${r2}$ 及 $${r1}$。` } },
    ];
    correctKey = '\\text{I only}';
    correctLabel = { en: 'I only', zh: '只有 I' };
    wrongOpts = [
      { latex: '\\text{I and II only}', label: { en: 'I and II only', zh: '只有 I 及 II' }, mistakeCode: 'FUN-03' },
      { latex: '\\text{I and III only}', label: { en: 'I and III only', zh: '只有 I 及 III' }, mistakeCode: 'FUN-03' },
      { latex: '\\text{II and III only}', label: { en: 'II and III only', zh: '只有 II 及 III' }, mistakeCode: 'FUN-04' },
    ];
    stepExplanation = {
      en: `I is true ($x^2$ term is $-x^2$). II is FALSE ($y$-intercept at $x = 0$ is $${trueYInt}$, not $${c}$). III is FALSE (at $x = ${r1}$, $y = ${c} \\neq 0$).`,
      zh: `I 正確（展開含 $-x^2$）；II 錯誤（$x=0$ 時 $y = ${trueYInt}$）；III 錯誤（因有 $+${c}$，$x = ${r1}$ 時 $y = ${c} \\neq 0$）。`,
    };
  }

  const expandedLatex = formatPoly([-1, r1 - r2, trueYInt], 'x');

  return {
    id: `fun-t5-iii-${r1}-${r2}-${c}-${pattern}`,
    templateId: 'fun-t5-roman-statements',
    seedKey: `fun-t5-iii:${r1}:${r2}:${c}:${pattern}`,
    nodeId: 'functions_graphs',
    tier: 5,
    format,
    topicTag: { en: 'HKDSE Paper 2 · I, II, III Statements', zh: 'HKDSE 卷二・I、II、III 判斷題' },
    prompt: {
      en: `Which of the following statements about the graph of $${eqLatex}$ is/are true?`,
      zh: `關於二次函數圖像 $${eqLatex}$，下列何者正確？`,
    },
    statements,
    options: buildMcOptions(correctKey, wrongOpts, rng, correctLabel),
    answerType: 'numeric',
    canonicalAnswer: '1',
    canonicalLatex: `\\text{${correctLabel.en}}`,
    requiredForm: 'none',
    defaultMistakeCode: 'FUN-03',
    conceptualNudge: {
      en: `Test each statement independently! Watch the constant $+${c}$ carefully—it shifts the entire parabola upward, so $(${r1} - x)(x + ${r2}) = 0$ no longer gives $y = 0$!`,
      zh: `逐一檢驗三句陳述！特別留意尾項 $+${c}$——它把整條拋物線向上平移，所以令括號為零時 $y$ 並不為 $0$！`,
    },
    checkpointPrompt: {
      en: `Check the sign of $(-x)(x) = -x^2$ for opening direction, set $x = 0$ to find the true $y$-intercept ($${trueYInt}$), and test any given coordinate directly.`,
      zh: `檢查 $(-x)(x) = -x^2$ 判別開口方向；代入 $x = 0$ 求真正 $y$ 截距（$${trueYInt}$），再代入指定坐標驗證！`,
    },
    workedSteps: [
      {
        en: `Expand the equation: $(${r1} - x)(x + ${r2}) + ${c} = ${expandedLatex}$.`,
        zh: `展開得 $y = ${expandedLatex}$。`,
      },
      stepExplanation,
      {
        en: `Therefore the correct choice is **${correctLabel.en}**.`,
        zh: `因此正確選項為 **${correctLabel.zh}**。`,
      },
    ],
  };
}

export function generateFunctionsGraphsQuestion(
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
