import type { QuestionFormat, QuestionSpec, Tier } from '../../types';
import {
  buildMcOptions,
  pick,
  randInt,
  type Rng,
} from '../mathUtils';

function flipOp(op: '<' | '<=' | '>' | '>='): '<' | '<=' | '>' | '>=' {
  switch (op) {
    case '<':
      return '>';
    case '<=':
      return '>=';
    case '>':
      return '<';
    case '>=':
      return '<=';
  }
}

function opLatex(op: '<' | '<=' | '>' | '>='): string {
  switch (op) {
    case '<':
      return '<';
    case '<=':
      return '\\le';
    case '>':
      return '>';
    case '>=':
      return '\\ge';
  }
}

function tier1(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Classic negative-division sign flip: b - a*x > c (or >=, <, <=)
    const a = pick([2, 3, 4, 5] as const, rng);
    const ans = randInt(-6, 6, rng);
    const b = randInt(2, 12, rng);
    const c = b - a * ans;
    const rawOp = pick(['<', '<=', '>', '>='] as const, rng);
    const solOp = flipOp(rawOp); // dividing by -a flips the sign!

    const correctLatex = `x ${opLatex(solOp)} ${ans}`;
    const wrongNoFlip = `x ${opLatex(rawOp)} ${ans}`;
    const wrongSignVal = `x ${opLatex(solOp)} ${-ans !== ans ? -ans : ans + 2}`;
    const wrongBoundary = `x ${opLatex(solOp === '<' ? '<=' : solOp === '<=' ? '<' : solOp === '>' ? '>=' : '>')} ${ans}`;

    return {
      id: `inq-t1-flip-${a}-${b}-${c}-${rawOp}`,
      templateId: 'inq-t1-neg-flip',
      seedKey: `inq-t1-flip:${a}:${b}:${c}:${rawOp}`,
      nodeId: 'inequalities',
      tier: 1,
      format,
      topicTag: { en: 'Linear Inequality · Negative Sign Flip', zh: '一元一次不等式・負數變號' },
      prompt: {
        en: `Solve the inequality $${b} - ${a}x ${opLatex(rawOp)} ${c}$.`,
        zh: `解不等式 $${b} - ${a}x ${opLatex(rawOp)} ${c}$。`,
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: wrongNoFlip, mistakeCode: 'INQ-01' },
          { latex: wrongSignVal, mistakeCode: 'INQ-01' },
          { latex: wrongBoundary, mistakeCode: 'INQ-03' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${ans}`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'INQ-01',
      conceptualNudge: {
        en: `Watch the coefficient of $x$ ($-${a}$)! Whenever you divide both sides by a **negative** number, you MUST reverse the inequality sign.`,
        zh: `留意 $x$ 的係數是負數（$-${a}$）！兩邊同除以負數時，不等號方向必須立即反轉。`,
      },
      checkpointPrompt: {
        en: `Subtract $${b}$: $-${a}x ${opLatex(rawOp)} ${c - b}$. Now divide by $-${a}$ and **flip** $${opLatex(rawOp)}$ to $${opLatex(solOp)}$.`,
        zh: `移項得 $-${a}x ${opLatex(rawOp)} ${c - b}$；除以 $-${a}$ 並把 $${opLatex(rawOp)}$ 反轉為 $${opLatex(solOp)}$。`,
      },
      workedSteps: [
        {
          en: `Subtract $${b}$ from both sides: $-${a}x ${opLatex(rawOp)} ${c - b}$.`,
          zh: `兩邊減 $${b}$：$-${a}x ${opLatex(rawOp)} ${c - b}$。`,
        },
        {
          en: `Divide both sides by $-${a}$ (reverse inequality sign): $${correctLatex}$.`,
          zh: `兩邊同除以 $-${a}$ 並反轉不等號，得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Live SVG Number Line Reading (open vs closed circle, left vs right ray)
  const bound = randInt(-4, 4, rng);
  const dir = pick(['left', 'right'] as const, rng);
  const inclusive = randInt(0, 1, rng) === 0;
  const op: '<' | '<=' | '>' | '>=' =
    dir === 'right' ? (inclusive ? '>=' : '>') : inclusive ? '<=' : '<';
  const wrongIncOp: '<' | '<=' | '>' | '>=' =
    dir === 'right' ? (inclusive ? '>' : '>=') : inclusive ? '<' : '<=';
  const wrongDirOp = flipOp(op);

  const correctLatex = `x ${opLatex(op)} ${bound}`;

  return {
    id: `inq-t1-nl-${bound}-${dir}-${inclusive ? 'c' : 'o'}`,
    templateId: 'inq-t1-svg-numberline',
    seedKey: `inq-t1-nl:${bound}:${dir}:${inclusive}`,
    nodeId: 'inequalities',
    tier: 1,
    format,
    topicTag: { en: 'Number Line Representation', zh: '數線圖像判讀' },
    prompt: {
      en: 'Which of the following inequalities is represented by the number line shown below?',
      zh: '下列哪一項不等式對應下方數線所示的解？',
    },
    diagram: {
      kind: 'number_line',
      rays: [{ bound, dir, inclusive }],
    },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x ${opLatex(wrongIncOp)} ${bound}`, mistakeCode: 'INQ-03' },
        { latex: `x ${opLatex(wrongDirOp)} ${bound}`, mistakeCode: 'INQ-01' },
        { latex: `x ${opLatex(flipOp(wrongIncOp))} ${bound}`, mistakeCode: 'INQ-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${bound}`,
    canonicalLatex: correctLatex,
    requiredForm: 'none',
    defaultMistakeCode: 'INQ-03',
    conceptualNudge: {
      en: 'Check TWO clues on the number line: (1) Arrow pointing right $= > / \\ge$, left $= < / \\le$; (2) **Solid dot** includes equals ($\\le, \\ge$), **hollow circle** excludes equals ($<, >$).',
      zh: '觀察數線兩大線索：（1）箭嘴向右代表大於、向左代表小於；（2）**實心點**包含等號（$\\le, \\ge$），**空心點**不含等號（$<, >$）。',
    },
    checkpointPrompt: {
      en: `The dot at $${bound}$ is **${inclusive ? 'solid (closed)' : 'hollow (open)'}** and the ray points to the **${dir}**, giving $${correctLatex}$.`,
      zh: `點 $${bound}$ 是**${inclusive ? '實心點' : '空心點'}**，且箭嘴指向**${dir === 'right' ? '右方' : '左方'}**，故為 $${correctLatex}$。`,
    },
    workedSteps: [
      {
        en: `The ray extends to the ${dir} of $${bound}$, so $x$ is ${dir === 'right' ? 'greater' : 'less'} than $${bound}$.`,
        zh: `解線由 $${bound}$ 向${dir === 'right' ? '右' : '左'}延伸。`,
      },
      {
        en: `The ${inclusive ? 'solid' : 'hollow'} circle at $${bound}$ means $${bound}$ is ${inclusive ? 'included' : 'excluded'}, hence $${correctLatex}$.`,
        zh: `$${bound}$ 處為${inclusive ? '實心點（包含等號）' : '空心點（不含等號）'}，因此答案為 $${correctLatex}$。`,
      },
    ],
  };
}

function tier2(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Bracketed two-sided linear inequality: a(x - b) >= cx + d  with a < c so x-coeff becomes negative!
    const a = pick([2, 3] as const, rng);
    const diff = pick([2, 3, 4] as const, rng); // c - a = diff > 0 -> (a - c) = -diff < 0
    const c = a + diff;
    const b = randInt(1, 5, rng);
    const ans = randInt(-4, 5, rng);
    // a(ans - b) = c*ans + d => d = a*ans - a*b - c*ans = -diff*ans - a*b
    const d = -diff * ans - a * b;
    const rawOp = pick(['<', '<=', '>', '>='] as const, rng);
    const solOp = flipOp(rawOp); // (a - c) = -diff < 0 flips sign!

    const rhs = d >= 0 ? `${c}x + ${d}` : `${c}x - ${Math.abs(d)}`;
    const correctLatex = `x ${opLatex(solOp)} ${ans}`;

    return {
      id: `inq-t2-brk-${a}-${b}-${c}-${d}-${rawOp}`,
      templateId: 'inq-t2-brackets',
      seedKey: `inq-t2-brk:${a}:${b}:${c}:${d}:${rawOp}`,
      nodeId: 'inequalities',
      tier: 2,
      format,
      topicTag: { en: 'Brackets & Collecting Terms', zh: '去括號與移項不等式' },
      prompt: {
        en: `Solve the inequality $${a}(x - ${b}) ${opLatex(rawOp)} ${rhs}$.`,
        zh: `解不等式 $${a}(x - ${b}) ${opLatex(rawOp)} ${rhs}$。`,
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `x ${opLatex(rawOp)} ${ans}`, mistakeCode: 'INQ-01' },
          { latex: `x ${opLatex(solOp)} ${ans + 2}`, mistakeCode: 'INQ-04' },
          { latex: `x ${opLatex(rawOp)} ${-ans !== ans ? -ans : ans - 2}`, mistakeCode: 'INQ-01' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${ans}`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'INQ-01',
      conceptualNudge: {
        en: `Expand $${a}(x - ${b}) = ${a}x - ${a * b}$ first. Tip: move $${a}x$ to the right side ($${c}x - ${a}x = ${diff}x$) so $x$ stays positive and you avoid negative-division traps!`,
        zh: `先展開 $${a}(x - ${b}) = ${a}x - ${a * b}$。秘訣：把 $${a}x$ 移往右邊變成正係數 $${diff}x$，可避免除負數忘記變號！`,
      },
      checkpointPrompt: {
        en: `$${a}x - ${a * b} ${opLatex(rawOp)} ${rhs} \\Rightarrow ${-a * b - d} ${opLatex(rawOp)} ${diff}x$, so $${correctLatex}$.`,
        zh: `移項整理得 $${-a * b - d} ${opLatex(rawOp)} ${diff}x$，兩邊除以 $${diff}$ 即得 $${correctLatex}$。`,
      },
      workedSteps: [
        {
          en: `Expand LHS: $${a}x - ${a * b} ${opLatex(rawOp)} ${rhs}$.`,
          zh: `展開左式：$${a}x - ${a * b} ${opLatex(rawOp)} ${rhs}$。`,
        },
        {
          en: `Collect $x$-terms: $-${diff}x ${opLatex(rawOp)} ${d + a * b}$.`,
          zh: `合併同類項：$-${diff}x ${opLatex(rawOp)} ${d + a * b}$。`,
        },
        {
          en: `Divide by $-${diff}$ and flip the sign: $${correctLatex}$.`,
          zh: `兩邊同除以 $-${diff}$ 並反轉不等號，得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Fractional inequality with negative x numerator: (b - ax)/m < c - x  (classic HKDSE Paper 2 Q5!)
  const m = pick([2, 3, 4] as const, rng);
  const a = pick([1, 2, 3] as const, rng);
  // (b - a*x)/m > k - x  => b - a*x > m*k - m*x  => (m - a)x > m*k - b
  // Ensure m !== a so (m - a) !== 0
  const mClean = m === a ? m + 1 : m;
  const coeff = mClean - a;
  const ans = randInt(-4, 5, rng);
  const k = randInt(1, 6, rng);
  const b = mClean * k - coeff * ans;
  const rawOp = pick(['<', '<=', '>', '>='] as const, rng);
  const solOp = coeff > 0 ? rawOp : flipOp(rawOp);

  const numLatex = a === 1 ? `${b} - x` : `${b} - ${a}x`;
  const correctLatex = `x ${opLatex(solOp)} ${ans}`;
  const wrongForgotMultX = `x ${opLatex(solOp)} ${ans + mClean}`;

  return {
    id: `inq-t2-frac-${mClean}-${a}-${b}-${k}-${rawOp}`,
    templateId: 'inq-t2-fractional',
    seedKey: `inq-t2-frac:${mClean}:${a}:${b}:${k}:${rawOp}`,
    nodeId: 'inequalities',
    tier: 2,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Fractional Inequality', zh: 'HKDSE 卷二・分數線性不等式' },
    prompt: {
      en: `Solve the inequality $\\dfrac{${numLatex}}{${mClean}} ${opLatex(rawOp)} ${k} - x$.`,
      zh: `解不等式 $\\dfrac{${numLatex}}{${mClean}} ${opLatex(rawOp)} ${k} - x$。`,
    },
    options: buildMcOptions(
      correctLatex,
      [
        { latex: `x ${opLatex(flipOp(solOp))} ${ans}`, mistakeCode: 'INQ-01' },
        { latex: wrongForgotMultX, mistakeCode: 'INQ-04' },
        { latex: `x ${opLatex(solOp)} ${-ans !== ans ? -ans : ans - 2}`, mistakeCode: 'INQ-04' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${ans}`,
    canonicalLatex: correctLatex,
    requiredForm: 'none',
    defaultMistakeCode: 'INQ-04',
    conceptualNudge: {
      en: `Multiply EVERY term on both sides by the positive denominator $${mClean}$ (so the sign does not flip yet!), including both $${k}$ and $-x$.`,
      zh: `兩邊同乘正分母 $${mClean}$（乘正數不等號不變），切記右邊的 $${k}$ 與 $-x$ 都要乘以 $${mClean}$！`,
    },
    checkpointPrompt: {
      en: `Clearing the denominator gives $${numLatex} ${opLatex(rawOp)} ${mClean * k} - ${mClean}x \\Rightarrow ${coeff}x ${opLatex(rawOp)} ${mClean * k - b}$.`,
      zh: `去分母得 $${numLatex} ${opLatex(rawOp)} ${mClean * k} - ${mClean}x$，整理成 $${coeff}x ${opLatex(rawOp)} ${mClean * k - b}$。`,
    },
    workedSteps: [
      {
        en: `Multiply both sides by $${mClean}$: $${numLatex} ${opLatex(rawOp)} ${mClean * k} - ${mClean}x$.`,
        zh: `兩邊同乘 $${mClean}$ 去分母：$${numLatex} ${opLatex(rawOp)} ${mClean * k} - ${mClean}x$。`,
      },
      {
        en: `Collect $x$-terms: $${coeff}x ${opLatex(rawOp)} ${mClean * k - b} \\Rightarrow ${correctLatex}$.`,
        zh: `移項並求解得 $${correctLatex}$。`,
      },
    ],
  };
}

function tier3(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Classic Compound "AND" inequality: a < px + q <= b with SVG number line preview!
    const p = pick([2, 3, 4] as const, rng);
    const leftBound = randInt(-4, 1, rng);
    const span = randInt(3, 6, rng);
    const rightBound = leftBound + span;
    const q = pick([-5, -3, -2, 1, 2, 3, 5] as const, rng);
    const leftInc = randInt(0, 1, rng) === 0;
    const rightInc = !leftInc;
    const opL: '<' | '<=' = leftInc ? '<=' : '<';
    const opR: '<' | '<=' = rightInc ? '<=' : '<';

    const A = p * leftBound + q;
    const B = p * rightBound + q;
    const midExpr = q > 0 ? `${p}x + ${q}` : `${p}x - ${Math.abs(q)}`;
    const correctLatex = `${leftBound} ${opLatex(opL)} x ${opLatex(opR)} ${rightBound}`;

    return {
      id: `inq-t3-and-${p}-${q}-${leftBound}-${rightBound}-${leftInc ? 1 : 0}`,
      templateId: 'inq-t3-compound-and',
      seedKey: `inq-t3-and:${p}:${q}:${leftBound}:${rightBound}:${leftInc}`,
      nodeId: 'inequalities',
      tier: 3,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Compound "AND" Inequality', zh: 'HKDSE 卷二・雙邊複合不等式' },
      prompt: {
        en: `Solve the compound inequality $${A} ${opLatex(opL)} ${midExpr} ${opLatex(opR)} ${B}$.`,
        zh: `解複合不等式 $${A} ${opLatex(opL)} ${midExpr} ${opLatex(opR)} ${B}$。`,
      },
      options: buildMcOptions(
        correctLatex,
        [
          {
            latex: `${leftBound} ${opLatex(rightInc ? '<=' : '<')} x ${opLatex(leftInc ? '<=' : '<')} ${rightBound}`,
            mistakeCode: 'INQ-03',
          },
          {
            latex: `x ${opLatex(opL)} ${leftBound} \\text{ or } x ${opLatex(flipOp(opR))} ${rightBound}`,
            mistakeCode: 'INQ-02',
          },
          {
            latex: `${leftBound + q} ${opLatex(opL)} x ${opLatex(opR)} ${rightBound + q}`,
            mistakeCode: 'INQ-04',
          },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${leftBound}`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'INQ-03',
      conceptualNudge: {
        en: `Perform the SAME operation to all THREE parts simultaneously: first ${q > 0 ? `subtract $${q}$` : `add $${Math.abs(q)}$`}, then divide all three parts by $${p}$!`,
        zh: `對左、中、右三部分同時做相同運算：先${q > 0 ? `減 $${q}$` : `加 $${Math.abs(q)}$`}，再同除以 $${p}$！`,
      },
      checkpointPrompt: {
        en: `After isolating $${p}x$, you get $${p * leftBound} ${opLatex(opL)} ${p}x ${opLatex(opR)} ${p * rightBound}$. Divide all three sides by $${p}$.`,
        zh: `整理中段得 $${p * leftBound} ${opLatex(opL)} ${p}x ${opLatex(opR)} ${p * rightBound}$，三邊同除以 $${p}$ 即可。`,
      },
      workedSteps: [
        {
          en: `${q > 0 ? `Subtract $${q}$` : `Add $${Math.abs(q)}$`} across all three parts: $${p * leftBound} ${opLatex(opL)} ${p}x ${opLatex(opR)} ${p * rightBound}$.`,
          zh: `三部分同時${q > 0 ? `減 $${q}$` : `加 $${Math.abs(q)}$`}：$${p * leftBound} ${opLatex(opL)} ${p}x ${opLatex(opR)} ${p * rightBound}$。`,
        },
        {
          en: `Divide by $${p}$: $${correctLatex}$.`,
          zh: `三部分同除以 $${p}$ 得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Greatest / Least integer satisfying a linear inequality (tests strict vs inclusive off-by-one!)
  const askGreatest = randInt(0, 1, rng) === 0;
  const strict = randInt(0, 1, rng) === 0;
  const a = pick([2, 3, 4] as const, rng);
  const k = randInt(-3, 5, rng);
  // Construct either exact integer boundary k or fractional boundary k + 0.5 (when a=2)
  const fractional = randInt(0, 1, rng) === 0;
  const rhs = fractional ? a * k + 1 : a * k;
  const op: '<' | '<=' | '>' | '>=' = askGreatest
    ? strict
      ? '<'
      : '<='
    : strict
      ? '>'
      : '>=';

  // Inequality: -a*x (flip op) -rhs  so students must ALSO reverse the sign!
  const rawOp = flipOp(op);
  const cShift = randInt(3, 10, rng);
  // cShift - a*x rawOp cShift - rhs  => -a*x rawOp -rhs  => x op rhs/a
  const rightConst = cShift - rhs;
  const boundaryVal = rhs / a;
  const ansInt = askGreatest
    ? strict
      ? Math.ceil(boundaryVal) - 1
      : Math.floor(boundaryVal)
    : strict
      ? Math.floor(boundaryVal) + 1
      : Math.ceil(boundaryVal);

  return {
    id: `inq-t3-extint-${askGreatest ? 'g' : 'l'}-${strict ? 's' : 'i'}-${a}-${k}-${fractional ? 'f' : 'w'}`,
    templateId: 'inq-t3-greatest-least-int',
    seedKey: `inq-t3-extint:${askGreatest}:${strict}:${a}:${k}:${fractional}`,
    nodeId: 'inequalities',
    tier: 3,
    format,
    topicTag: {
      en: askGreatest ? 'Greatest Integer Solution' : 'Least Integer Solution',
      zh: askGreatest ? '最大整數解' : '最小整數解',
    },
    prompt: {
      en: `Find the **${askGreatest ? 'greatest' : 'least'} integer** satisfying $${cShift} - ${a}x ${opLatex(rawOp)} ${rightConst}$.`,
      zh: `求滿足不等式 $${cShift} - ${a}x ${opLatex(rawOp)} ${rightConst}$ 的**${askGreatest ? '最大' : '最小'}整數**。`,
    },
    options: buildMcOptions(
      `${ansInt}`,
      [
        { latex: `${ansInt + 1}`, mistakeCode: 'INQ-05' },
        { latex: `${ansInt - 1}`, mistakeCode: 'INQ-05' },
        { latex: `${-ansInt !== ansInt ? -ansInt : ansInt + 2}`, mistakeCode: 'INQ-01' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${ansInt}`,
    canonicalLatex: `${ansInt}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'INQ-05',
    conceptualNudge: {
      en: `First solve for $x$ carefully (don't forget to flip the sign when dividing by $-${a}$!), then check whether the boundary itself is allowed!`,
      zh: `先解出 $x$ 的範圍（除以 $-${a}$ 要反轉不等號！），再細心核對邊界本身是否包含在解內！`,
    },
    checkpointPrompt: {
      en: `Solving gives $x ${opLatex(op)} ${fractional ? `\\frac{${rhs}}{${a}}` : `${k}`}$. Test your chosen integer AND the adjacent integer in the original inequality!`,
      zh: `解得 $x ${opLatex(op)} ${fractional ? `\\frac{${rhs}}{${a}}` : `${k}`}$。把所選整數及相鄰整數代回原式驗算！`,
    },
    workedSteps: [
      {
        en: `Subtract $${cShift}$: $-${a}x ${opLatex(rawOp)} ${-rhs}$.`,
        zh: `移項得 $-${a}x ${opLatex(rawOp)} ${-rhs}$。`,
      },
      {
        en: `Divide by $-${a}$ (reverse sign): $x ${opLatex(op)} ${fractional ? `\\frac{${rhs}}{${a}}` : `${k}`}$.`,
        zh: `同除以 $-${a}$ 並反轉不等號：$x ${opLatex(op)} ${fractional ? `\\frac{${rhs}}{${a}}` : `${k}`}$。`,
      },
      {
        en: `Hence the ${askGreatest ? 'greatest' : 'least'} integer satisfying the inequality is $${ansInt}$.`,
        zh: `因此滿足條件的${askGreatest ? '最大' : '最小'}整數為 $${ansInt}$。`,
      },
    ],
  };
}

function tier4(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Classic HKDSE Paper 2 Compound "OR" inequality (overlapping rays OR opposite rays)
    const isSameDir = randInt(0, 1, rng) === 0;
    const b1 = randInt(-3, 2, rng);
    const b2 = b1 + randInt(2, 5, rng);

    if (isSameDir) {
      // (x > b1) OR (x > b2) -> union collapses to x > b1! (Trap: students pick x > b2 as if it were AND!)
      const p1 = pick([2, 3] as const, rng);
      const q1 = randInt(1, 6, rng);
      const rhs1 = p1 * b1 + q1;
      // Second inequality has negative coeff: c2 - 2x < c2 - 2*b2 => x > b2
      const c2 = randInt(2, 9, rng);
      const rhs2 = c2 - 2 * b2;

      const correctLatex = `x > ${b1}`;
      return {
        id: `inq-t4-orsame-${b1}-${b2}-${p1}-${q1}`,
        templateId: 'inq-t4-compound-or',
        seedKey: `inq-t4-orsame:${b1}:${b2}:${p1}:${q1}`,
        nodeId: 'inequalities',
        tier: 4,
        format,
        topicTag: { en: 'HKDSE Paper 2 · Compound "OR" Inequality', zh: 'HKDSE 卷二・複合「或」不等式' },
        prompt: {
          en: `The solution of $${p1}x + ${q1} > ${rhs1}$ **or** $${c2} - 2x < ${rhs2}$ is`,
          zh: `$${p1}x + ${q1} > ${rhs1}$ **或** $${c2} - 2x < ${rhs2}$ 的解為`,
        },
        options: buildMcOptions(
          correctLatex,
          [
            { latex: `x > ${b2}`, mistakeCode: 'INQ-02' },
            { latex: `${b1} < x < ${b2}`, mistakeCode: 'INQ-02' },
            { latex: `x < ${b2}`, mistakeCode: 'INQ-01' },
          ],
          rng
        ),
        answerType: 'numeric',
        canonicalAnswer: `${b1}`,
        canonicalLatex: correctLatex,
        requiredForm: 'none',
        defaultMistakeCode: 'INQ-02',
        conceptualNudge: {
          en: 'Solve BOTH inequalities separately first, then notice the connector is **OR** (take the wider union covering EITHER ray, not just the overlap!).',
          zh: '先分別解兩條不等式，留意連接詞是 **「或 (or)」**——只要滿足其中一條即可，應取較寬鬆的併集！',
        },
        checkpointPrompt: {
          en: `You get $x > ${b1}$ **or** $x > ${b2}$. Since every number $> ${b2}$ is already $> ${b1}$, the union simplifies to $x > ${b1}$!`,
          zh: `兩式解得 $x > ${b1}$ 或 $x > ${b2}$；因凡大於 $${b2}$ 必已大於 $${b1}$，合併後為 $x > ${b1}$！`,
        },
        workedSteps: [
          {
            en: `First inequality: $${p1}x > ${rhs1 - q1} \\Rightarrow x > ${b1}$.`,
            zh: `第一式：$${p1}x > ${rhs1 - q1} \\Rightarrow x > ${b1}$。`,
          },
          {
            en: `Second inequality: $-2x < ${-2 * b2} \\Rightarrow x > ${b2}$ (sign flips!).`,
            zh: `第二式：$-2x < ${-2 * b2} \\Rightarrow x > ${b2}$（除負數變號）。`,
          },
          {
            en: `Combining with **OR** (union): $x > ${b1}$ or $x > ${b2} \\iff ${correctLatex}$.`,
            zh: `以**「或」**合併取併集，得 $${correctLatex}$。`,
          },
        ],
      };
    }

    // Opposite rays with SVG Number Line! (x <= b1 or x > b2)
    const p1 = pick([2, 3] as const, rng);
    const rhs1 = p1 * b1 - 4;
    const rhs2 = 2 * b2 + 5;
    const correctLatex = `x \\le ${b1} \\text{ or } x > ${b2}`;

    return {
      id: `inq-t4-oropp-${b1}-${b2}-${p1}`,
      templateId: 'inq-t4-compound-or',
      seedKey: `inq-t4-oropp:${b1}:${b2}:${p1}`,
      nodeId: 'inequalities',
      tier: 4,
      format,
      topicTag: { en: 'HKDSE Paper 2 · Compound "OR" Rays', zh: 'HKDSE 卷二・雙向「或」不等式' },
      prompt: {
        en: `The figure represents the solution of a compound inequality. Which of the following matches the solution of $${p1}x - 4 \\le ${rhs1}$ **or** $2x + 5 > ${rhs2}$?`,
        zh: `下圖數線表示某複合不等式的解。下列何者為 $${p1}x - 4 \\le ${rhs1}$ **或** $2x + 5 > ${rhs2}$ 的解？`,
      },
      diagram: {
        kind: 'number_line',
        rays: [
          { bound: b1, dir: 'left', inclusive: true },
          { bound: b2, dir: 'right', inclusive: false },
        ],
      },
      options: buildMcOptions(
        correctLatex,
        [
          {
            latex: `${b1} \\le x < ${b2}`,
            label: { en: `$${b1} \\le x < ${b2}$`, zh: `$${b1} \\le x < ${b2}$` },
            mistakeCode: 'INQ-02',
          },
          {
            latex: `x < ${b1} \\text{ or } x \\ge ${b2}`,
            label: { en: `$x < ${b1}$ or $x \\ge ${b2}$`, zh: `$x < ${b1}$ 或 $x \\ge ${b2}$` },
            mistakeCode: 'INQ-03',
          },
          {
            latex: `\\text{No solution}`,
            label: { en: 'No real solution', zh: '無實數解' },
            mistakeCode: 'INQ-02',
          },
        ],
        rng,
        { en: `$x \\le ${b1}$ or $x > ${b2}$`, zh: `$x \\le ${b1}$ 或 $x > ${b2}$` }
      ),
      answerType: 'numeric',
      canonicalAnswer: `${b1}`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'INQ-02',
      conceptualNudge: {
        en: 'Solve each inequality separately and match the solid dot ($\\le$) and hollow dot ($>$) on the two rays!',
        zh: '分別解出兩條不等式，再核對數線上的實心點（$\\le$）與空心點（$>$）！',
      },
      checkpointPrompt: {
        en: `First gives $x \\le ${b1}$; second gives $x > ${b2}$. Because they are joined by **OR**, keep BOTH rays!`,
        zh: `兩式分別得 $x \\le ${b1}$ 及 $x > ${b2}$；因連接詞是「或」，兩段解均保留！`,
      },
      workedSteps: [
        {
          en: `Solve first: $${p1}x \\le ${p1 * b1} \\Rightarrow x \\le ${b1}$.`,
          zh: `第一式得 $x \\le ${b1}$。`,
        },
        {
          en: `Solve second: $2x > ${2 * b2} \\Rightarrow x > ${b2}$.`,
          zh: `第二式得 $x > ${b2}$。`,
        },
        {
          en: `Combined with **OR**: $x \\le ${b1}$ or $x > ${b2}$.`,
          zh: `合併為 $x \\le ${b1}$ 或 $x > ${b2}$。`,
        },
      ],
    };
  }

  // Variant 1: Count number of integers satisfying a compound AND inequality (classic HKDSE Paper 2!)
  const lo = randInt(-4, 0, rng);
  const hi = lo + randInt(4, 7, rng);
  const loInc = randInt(0, 1, rng) === 0;
  const hiInc = randInt(0, 1, rng) === 0;
  const m = pick([2, 3] as const, rng);
  const shift = randInt(1, 5, rng);

  // lo (opL) (x + shift)/m (opR) hi  => m*lo - shift ... x ... m*hi - shift
  // Actually let's keep the solution directly in [lo, hi] for super clean counting:
  // m*lo + shift (opL) m*x + shift (opR) m*hi + shift
  const A = m * lo + shift;
  const B = m * hi + shift;
  const opL: '<' | '<=' = loInc ? '<=' : '<';
  const opR: '<' | '<=' = hiInc ? '<=' : '<';

  const minInt = loInc ? lo : lo + 1;
  const maxInt = hiInc ? hi : hi - 1;
  const count = maxInt - minInt + 1;

  return {
    id: `inq-t4-cnt-${lo}-${hi}-${loInc ? 1 : 0}-${hiInc ? 1 : 0}-${m}`,
    templateId: 'inq-t4-count-integers',
    seedKey: `inq-t4-cnt:${lo}:${hi}:${loInc}:${hiInc}:${m}`,
    nodeId: 'inequalities',
    tier: 4,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Counting Integer Solutions', zh: 'HKDSE 卷二・計算整數解個數' },
    prompt: {
      en: `Find the **number of integers** satisfying the compound inequality $${A} ${opLatex(opL)} ${m}x + ${shift} ${opLatex(opR)} ${B}$.`,
      zh: `求滿足複合不等式 $${A} ${opLatex(opL)} ${m}x + ${shift} ${opLatex(opR)} ${B}$ 的**整數數目**。`,
    },
    diagram: {
      kind: 'number_line',
      interval: { left: lo, right: hi, leftInclusive: loInc, rightInclusive: hiInc },
      captionLatex: `${lo} ${opLatex(opL)} x ${opLatex(opR)} ${hi}`,
    },
    options: buildMcOptions(
      `${count}`,
      [
        { latex: `${count - 1}`, mistakeCode: 'INQ-05' },
        { latex: `${count + 1}`, mistakeCode: 'INQ-05' },
        { latex: `${count + 2}`, mistakeCode: 'INQ-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${count}`,
    canonicalLatex: `${count}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'INQ-05',
    conceptualNudge: {
      en: 'First isolate $x$, then identify the **smallest** and **largest** integers inside the interval (check open vs. closed ends!), and compute $\\text{largest} - \\text{smallest} + 1$.',
      zh: '先解出 $x$ 的區間，再找出實際符合條件的**最小整數**與**最大整數**，最後計算「最大 $-$ 最小 $+ 1$」（別忘記計入 $0$！）。',
    },
    checkpointPrompt: {
      en: `The interval is $${lo} ${opLatex(opL)} x ${opLatex(opR)} ${hi}$, so the valid integers run from $${minInt}$ to $${maxInt}$ inclusive.`,
      zh: `解區間為 $${lo} ${opLatex(opL)} x ${opLatex(opR)} ${hi}$，符合的整數由 $${minInt}$ 至 $${maxInt}$。`,
    },
    workedSteps: [
      {
        en: `Subtract $${shift}$ and divide by $${m}$: $${lo} ${opLatex(opL)} x ${opLatex(opR)} ${hi}$.`,
        zh: `三邊減 $${shift}$ 再除以 $${m}$ 得 $${lo} ${opLatex(opL)} x ${opLatex(opR)} ${hi}$。`,
      },
      {
        en: `Valid integers are from $${minInt}$ to $${maxInt}$ inclusive: $(${maxInt}) - (${minInt}) + 1 = ${count}$.`,
        zh: `合資格整數由 $${minInt}$ 至 $${maxInt}$，共有 $(${maxInt}) - (${minInt}) + 1 = ${count}$ 個。`,
      },
    ],
  };
}

function tier5(format: QuestionFormat, rng: Rng): QuestionSpec {
  const variant = randInt(0, 1, rng);

  if (variant === 0) {
    // Classic HKDSE Paper 2 Section A Signature Trap: Fractional inequality AND/OR second inequality (absorption trap!)
    const isAnd = randInt(0, 1, rng) === 0;
    const m = pick([2, 3, 4] as const, rng);
    const b1 = randInt(-3, 2, rng);
    const b2 = b1 + randInt(2, 5, rng);

    // Inequality 1: (x + k1)/m > x - k2  => x + k1 > m*x - m*k2 => (m - 1)x < k1 + m*k2 => x < b2
    const k2 = randInt(1, 4, rng);
    const k1 = (m - 1) * b2 - m * k2;
    const num1 = k1 >= 0 ? `x + ${k1}` : `x - ${Math.abs(k1)}`;

    // Inequality 2: c - 2x > c - 2*b1 => x < b1 (notice b1 < b2!)
    const c = randInt(3, 10, rng);
    const rhs2 = c - 2 * b1;

    // Both give x < b2 and x < b1 (where b1 < b2)
    // AND -> tighter: x < b1
    // OR  -> wider:   x < b2
    const correctBound = isAnd ? b1 : b2;
    const trapBound = isAnd ? b2 : b1;
    const correctLatex = `x < ${correctBound}`;

    return {
      id: `inq-t5-trap-${isAnd ? 'and' : 'or'}-${m}-${b1}-${b2}`,
      templateId: 'inq-t5-and-or-trap',
      seedKey: `inq-t5-trap:${isAnd}:${m}:${b1}:${b2}`,
      nodeId: 'inequalities',
      tier: 5,
      format,
      topicTag: {
        en: isAnd ? 'HKDSE Paper 2 · Fractional AND Trap' : 'HKDSE Paper 2 · Fractional OR Trap',
        zh: isAnd ? 'HKDSE 卷二・分數複合「及」陷阱' : 'HKDSE 卷二・分數複合「或」陷阱',
      },
      prompt: {
        en: `The solution of $\\dfrac{${num1}}{${m}} > x - ${k2}$ **${isAnd ? 'and' : 'or'}** $${c} - 2x > ${rhs2}$ is`,
        zh: `$\\dfrac{${num1}}{${m}} > x - ${k2}$ **${isAnd ? '及' : '或'}** $${c} - 2x > ${rhs2}$ 的解為`,
      },
      options: buildMcOptions(
        correctLatex,
        [
          { latex: `x < ${trapBound}`, mistakeCode: 'INQ-02' },
          { latex: `${b1} < x < ${b2}`, mistakeCode: 'INQ-02' },
          { latex: `x > ${correctBound}`, mistakeCode: 'INQ-01' },
        ],
        rng
      ),
      answerType: 'numeric',
      canonicalAnswer: `${correctBound}`,
      canonicalLatex: correctLatex,
      requiredForm: 'none',
      defaultMistakeCode: 'INQ-02',
      conceptualNudge: {
        en: `Solve BOTH inequalities carefully (watch the negative sign flip in $${c} - 2x > ${rhs2}$!). Then apply **${isAnd ? 'AND = overlap (tighter)' : 'OR = union (wider)'}**—and test a number between $${b1}$ and $${b2}$ to be 100% sure!`,
        zh: `先分別解出兩條不等式（留意 $${c} - 2x > ${rhs2}$ 須反轉不等號！），再用**${isAnd ? '「及」取重疊（較嚴格）' : '「或」取併集（較寬鬆）'}**——亦可代入 $${b1}$ 與 $${b2}$ 之間的數試算！`,
      },
      checkpointPrompt: {
        en: `The two inequalities give $x < ${b2}$ and $x < ${b1}$. With **${isAnd ? 'AND' : 'OR'}**, keep the **${isAnd ? 'stricter' : 'wider'}** ray: $x < ${correctBound}$.`,
        zh: `兩式分別得 $x < ${b2}$ 及 $x < ${b1}$；以「${isAnd ? '及' : '或'}」合併須取較${isAnd ? '嚴格' : '寬鬆'}的 $x < ${correctBound}$。`,
      },
      workedSteps: [
        {
          en: `First inequality: $${num1} > ${m}x - ${m * k2} \\Rightarrow ${m - 1}x < ${(m - 1) * b2} \\Rightarrow x < ${b2}$.`,
          zh: `第一式通分去分母得 $x < ${b2}$。`,
        },
        {
          en: `Second inequality: $-2x > ${-2 * b1} \\Rightarrow x < ${b1}$ (sign reverses).`,
          zh: `第二式除 $-2$ 並反轉不等號得 $x < ${b1}$。`,
        },
        {
          en: `Combining with **${isAnd ? 'AND' : 'OR'}**: $${correctLatex}$.`,
          zh: `以「${isAnd ? '及' : '或'}」合併得 $${correctLatex}$。`,
        },
      ],
    };
  }

  // Variant 1: Authentic EMI HKDSE Paper 2 Budget Word Problem ("at most" / "at least")
  const scenarios = [
    {
      itemAEn: 'notebook',
      itemAPluralEn: 'notebooks',
      itemBEn: 'folder',
      itemBPluralEn: 'folders',
      itemAZh: '筆記簿',
      itemBZh: '文件夾',
      pA: 18,
      pB: 12,
    },
    {
      itemAEn: 'pen',
      itemAPluralEn: 'pens',
      itemBEn: 'highlighter',
      itemBPluralEn: 'highlighters',
      itemAZh: '原子筆',
      itemBZh: '螢光筆',
      pA: 15,
      pB: 9,
    },
    {
      itemAEn: 'sandwich',
      itemAPluralEn: 'sandwiches',
      itemBEn: 'juice box',
      itemBPluralEn: 'juice boxes',
      itemAZh: '三文治',
      itemBZh: '果汁',
      pA: 24,
      pB: 14,
    },
    {
      itemAEn: 'badminton shuttlecock tube',
      itemAPluralEn: 'badminton shuttlecock tubes',
      itemBEn: 'grip tape',
      itemBPluralEn: 'grip tapes',
      itemAZh: '羽毛球',
      itemBZh: '手膠',
      pA: 28,
      pB: 16,
    },
  ];
  const sc = pick(scenarios, rng);
  const totalItems = pick([10, 12, 15, 20] as const, rng);
  const maxA = randInt(4, totalItems - 3, rng);
  // Budget allows maxA of A and (totalItems - maxA) of B, plus a small remainder < (pA - pB) so maxA is strict!
  const diffPrice = sc.pA - sc.pB;
  const exactCost = maxA * sc.pA + (totalItems - maxA) * sc.pB;
  const extra = randInt(1, diffPrice - 1, rng);
  const budget = exactCost + extra;

  return {
    id: `inq-t5-word-${sc.pA}-${totalItems}-${maxA}-${extra}`,
    templateId: 'inq-t5-word-problem',
    seedKey: `inq-t5-word:${sc.pA}:${totalItems}:${maxA}:${extra}`,
    nodeId: 'inequalities',
    tier: 5,
    format,
    topicTag: { en: 'HKDSE Paper 2 · Inequality Word Problem', zh: 'HKDSE 卷二・不等式應用題' },
    prompt: {
      en: `The prices of a ${sc.itemAEn} and a ${sc.itemBEn} are HK\\$${sc.pA} and HK\\$${sc.pB} respectively. A student buys a total of $${totalItems}$ items and spends **at most** HK\\$${budget}. Find the **maximum number** of ${sc.itemAPluralEn} the student can buy.`,
      zh: `每件${sc.itemAZh}及${sc.itemBZh}的售價分別為 HK\\$${sc.pA} 及 HK\\$${sc.pB}。一名學生合共購買 $${totalItems}$ 件，總開支**不多於** HK\\$${budget}。求該學生最多可購買的${sc.itemAZh}數目。`,
    },
    options: buildMcOptions(
      `${maxA}`,
      [
        { latex: `${maxA + 1}`, mistakeCode: 'INQ-05' },
        { latex: `${maxA - 1}`, mistakeCode: 'INQ-05' },
        { latex: `${totalItems - maxA}`, mistakeCode: 'INQ-03' },
      ],
      rng
    ),
    answerType: 'numeric',
    canonicalAnswer: `${maxA}`,
    canonicalLatex: `${maxA}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'INQ-03',
    conceptualNudge: {
      en: `Let $x$ be the number of ${sc.itemAPluralEn}; then the number of ${sc.itemBPluralEn} is $(${totalItems} - x)$. Remember **"at most"** translates to $\\le$!`,
      zh: `設購買${sc.itemAZh} $x$ 件，則${sc.itemBZh}為 $(${totalItems} - x)$ 件。記住「**不多於 (at most)**」即 $\\le$！`,
    },
    checkpointPrompt: {
      en: `Set up $${sc.pA}x + ${sc.pB}(${totalItems} - x) \\le ${budget} \\Rightarrow ${diffPrice}x \\le ${budget - sc.pB * totalItems}$, then take the greatest integer!`,
      zh: `列式 $${sc.pA}x + ${sc.pB}(${totalItems} - x) \\le ${budget}$，解出 $x$ 後取最大整數！`,
    },
    workedSteps: [
      {
        en: `Let $x$ be the number of ${sc.itemAPluralEn}: $${sc.pA}x + ${sc.pB}(${totalItems} - x) \\le ${budget}$.`,
        zh: `設${sc.itemAZh}有 $x$ 件：$${sc.pA}x + ${sc.pB}(${totalItems} - x) \\le ${budget}$。`,
      },
      {
        en: `Simplify: $${diffPrice}x \\le ${budget - sc.pB * totalItems} \\Rightarrow x \\le ${((budget - sc.pB * totalItems) / diffPrice).toFixed(2)}$.`,
        zh: `化簡得 $${diffPrice}x \\le ${budget - sc.pB * totalItems} \\Rightarrow x \\le ${((budget - sc.pB * totalItems) / diffPrice).toFixed(2)}$。`,
      },
      {
        en: `Since $x$ must be an integer, the maximum number is $${maxA}$.`,
        zh: `因 $x$ 須為整數，故最多可買 $${maxA}$ 件。`,
      },
    ],
  };
}

export function generateInequalitiesQuestion(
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
