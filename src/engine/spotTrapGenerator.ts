import type { SkillNodeId, SpotTrapQuestion } from '../types';
import { formatFractionLatex, pick, randInt, shuffle, type Rng } from './mathUtils';

function genIndicesTrap(rng: Rng): SpotTrapQuestion {
  const a = randInt(2, 4, rng);
  const b = randInt(2, 4, rng);
  const k = pick([2, 3], rng);
  const c = randInt(1, Math.min(a + k - 1, a * k - 1), rng);

  return {
    id: `trap-ind-${Date.now()}-${Math.floor(rng() * 1e5)}`,
    seedKey: `trap_ind_${a}_${b}_${k}_${c}`,
    nodeId: 'indices_subject',
    mistakeCode: 'IND-01',
    prompt: {
      en: `A student simplified $\\dfrac{(x^{${a}} y^{${b}})^{${k}}}{x^{${c}}}$. Tap the exact step where the first mistake occurred.`,
      zh: `一位同學化簡 $\\dfrac{(x^{${a}} y^{${b}})^{${k}}}{x^{${c}}}$。請點按首次出錯的步驟。`,
    },
    steps: [
      {
        lineNumber: 1,
        latex: `\\dfrac{(x^{${a}} y^{${b}})^{${k}}}{x^{${c}}}`,
        note: { en: 'Given expression', zh: '原式' },
        isTrap: false,
        validReason: {
          en: 'Step 1 simply restates the original expression accurately.',
          zh: '步驟 1 只是正確抄寫原式。',
        },
      },
      {
        lineNumber: 2,
        latex: `= \\dfrac{x^{${a + k}} y^{${b + k}}}{x^{${c}}}`,
        note: { en: 'Expand the bracket power', zh: '展開括號外層指數' },
        isTrap: true,
      },
      {
        lineNumber: 3,
        latex: `= x^{${a + k - c}} y^{${b + k}}`,
        note: { en: 'Subtract index of x', zh: '相減同底數 x 的指數' },
        isTrap: false,
        validReason: {
          en: 'Step 3 follows valid index subtraction from Step 2 — the error started earlier!',
          zh: '步驟 3 承接上一步的同底相減法則是正確的，錯誤在更早一步出現！',
        },
      },
    ],
    trapLineNumber: 2,
    correctedStepLatex: `= \\dfrac{x^{${a * k}} y^{${b * k}}}{x^{${c}}} = x^{${a * k - c}} y^{${b * k}}`,
    explanation: {
      en: `By the Power of a Power law $(x^m)^n = x^{mn}$, multiply the exponents ($${a} \\times ${k} = ${a * k}$, $${b} \\times ${k} = ${b * k}$), never add them!`,
      zh: `根據冪的乘方法則 $(x^m)^n = x^{mn}$，括號內外指數應相乘（$${a} \\times ${k} = ${a * k}$、$${b} \\times ${k} = ${b * k}$），切勿相加！`,
    },
  };
}

function genFactorizationTrap(rng: Rng): SpotTrapQuestion {
  const k = pick([2, 3, 5], rng);
  const a = pick([2, 3, 4, 5], rng);
  const ka2 = k * a * a;

  return {
    id: `trap-fac-${Date.now()}-${Math.floor(rng() * 1e5)}`,
    seedKey: `trap_fac_${k}_${a}`,
    nodeId: 'factorization_percent',
    mistakeCode: 'FAC-01',
    prompt: {
      en: `A student factorized $${k}x^2 - ${ka2}$ completely. Tap the exact step containing the Paper 2 error.`,
      zh: `一位同學把 $${k}x^2 - ${ka2}$ 完全因式分解。請點按出現錯誤的步驟。`,
    },
    steps: [
      {
        lineNumber: 1,
        latex: `${k}x^2 - ${ka2}`,
        note: { en: 'Given expression', zh: '原式' },
        isTrap: false,
        validReason: { en: 'Step 1 is the original expression.', zh: '步驟 1 是原式，沒有錯誤。' },
      },
      {
        lineNumber: 2,
        latex: `= ${k}(x^2 - ${a * a})`,
        note: { en: 'Extract common factor', zh: '抽出公因數' },
        isTrap: false,
        validReason: {
          en: `Extracting the common factor ${k} is completely valid—look at what they did next!`,
          zh: `先抽出公因數 ${k} 完全正確——留意他們下一步的結論！`,
        },
      },
      {
        lineNumber: 3,
        latex: `\\therefore\\; ${k}(x^2 - ${a * a}) \\text{ (finished)}`,
        note: { en: 'Stop and claim final answer', zh: '直接作答為最終答案' },
        isTrap: true,
      },
    ],
    trapLineNumber: 3,
    correctedStepLatex: `= ${k}(x - ${a})(x + ${a})`,
    explanation: {
      en: `Incomplete factorization! $x^2 - ${a * a}$ is a difference of two squares and must be factorized further into $(x - ${a})(x + ${a})$.`,
      zh: `因式分解未完成！$x^2 - ${a * a}$ 屬平方差，必須進一步分解成 $(x - ${a})(x + ${a})$。`,
    },
  };
}

function genQuadraticTrap(rng: Rng): SpotTrapQuestion {
  const a = pick([1, 2, 3], rng);
  const r = pick([2, 3, 4, 5, 6], rng);
  const rhs = a * r;
  const lhsLead = a === 1 ? '' : `${a}`;

  return {
    id: `trap-qud-${Date.now()}-${Math.floor(rng() * 1e5)}`,
    seedKey: `trap_qud_${a}_${r}`,
    nodeId: 'quadratic_equations',
    mistakeCode: 'QUD-02',
    prompt: {
      en: `A student solved $${lhsLead}x^2 = ${rhs}x$. Tap the exact step where a valid root was lost!`,
      zh: `一位同學解方程 $${lhsLead}x^2 = ${rhs}x$。請點按導致漏根的關鍵步驟！`,
    },
    steps: [
      {
        lineNumber: 1,
        latex: `${lhsLead}x^2 = ${rhs}x`,
        note: { en: 'Original equation', zh: '原方程' },
        isTrap: false,
        validReason: { en: 'Step 1 is the original equation.', zh: '步驟 1 只是原方程。' },
      },
      {
        lineNumber: 2,
        latex: `${lhsLead}x = ${rhs}`,
        note: { en: 'Divide both sides by x', zh: '兩邊同除以 x' },
        isTrap: true,
      },
      {
        lineNumber: 3,
        latex: `x = ${r}`,
        note: { en: 'Solve linear equation', zh: '解一次方程' },
        isTrap: false,
        validReason: {
          en: `Solving ${lhsLead}x = ${rhs} gives x = ${r} validly, but the damage already happened in Step 2!`,
          zh: `由 ${lhsLead}x = ${rhs} 計出 x = ${r} 本身沒錯，但漏根早已發生於步驟 2！`,
        },
      },
    ],
    trapLineNumber: 2,
    correctedStepLatex: `${lhsLead}x^2 - ${rhs}x = 0 \\implies x(${lhsLead}x - ${rhs}) = 0 \\implies x = 0 \\text{ or } ${r}`,
    explanation: {
      en: 'Never divide both sides by $x$ because $x$ can equal $0$! Move terms to one side and factor out $x$ to keep both roots ($0$ and $' + r + '$).',
      zh: `切勿把兩邊直接除以 $x$（因為 $x$ 可以等於 $0$）！應移項並抽出公因式 $x$，保留 $x = 0$ 及 $x = ${r}$ 兩個根。`,
    },
  };
}

function genFunctionsTrap(rng: Rng): SpotTrapQuestion {
  const a = pick([-2, -1, 1, 2], rng);
  const h = pick([2, 3, 4, 5], rng);
  const k = pick([-4, -3, 2, 5, 6], rng);
  const aStr = a === 1 ? '' : a === -1 ? '-' : `${a}`;
  const kStr = k > 0 ? `+ ${k}` : `- ${Math.abs(k)}`;
  const eq = `y = ${aStr}(x - ${h})^2 ${kStr}`;

  return {
    id: `trap-fun-${Date.now()}-${Math.floor(rng() * 1e5)}`,
    seedKey: `trap_fun_${a}_${h}_${k}`,
    nodeId: 'functions_graphs',
    mistakeCode: 'FUN-03',
    prompt: {
      en: `A student found the features of the parabola $${eq}$. Tap the step with the sign error.`,
      zh: `一位同學找出拋物線 $${eq}$ 的特徵。請點按出現正負號錯誤的步驟。`,
    },
    steps: [
      {
        lineNumber: 1,
        latex: eq,
        note: { en: 'Vertex form equation', zh: '頂點式方程' },
        isTrap: false,
        validReason: { en: 'Step 1 restates the given vertex form.', zh: '步驟 1 是題目原式。' },
      },
      {
        lineNumber: 2,
        latex: a > 0 ? `a = ${a} > 0 \\implies \\text{opens upward}` : `a = ${a} < 0 \\implies \\text{opens downward}`,
        note: { en: 'Check opening direction', zh: '判斷開口方向' },
        isTrap: false,
        validReason: {
          en: `Checking the sign of a = ${a} correctly determines the opening direction.`,
          zh: `根據 $a = ${a}$ 的正負判斷開口方向完全正確。`,
        },
      },
      {
        lineNumber: 3,
        latex: `\\text{Vertex} = (-${h}, ${k})`,
        note: { en: 'Read vertex coordinates', zh: '讀出頂點坐標' },
        isTrap: true,
      },
      {
        lineNumber: 4,
        latex: a > 0 ? `\\text{Minimum value of } y = ${k}` : `\\text{Maximum value of } y = ${k}`,
        note: { en: 'State optimum value', zh: '寫出極值' },
        isTrap: false,
        validReason: {
          en: `The optimum value of y is indeed ${k} (the constant term outside the square).`,
          zh: `函數的極值確實是常數項 ${k}，沒有出錯。`,
        },
      },
    ],
    trapLineNumber: 3,
    correctedStepLatex: `\\text{Vertex} = (${h}, ${k})`,
    explanation: {
      en: `Compare with $y = a(x - h)^2 + k$: $(x - ${h}) = 0$ gives $x = +${h}$, NOT $-${h}$! So the vertex is $(${h}, ${k})$.`,
      zh: `對照 $y = a(x - h)^2 + k$：令 $x - ${h} = 0$ 得 $x = +${h}$（而非 $-${h}$），因此頂點應為 $(${h}, ${k})$。`,
    },
  };
}

function genPolynomialsTrap(rng: Rng): SpotTrapQuestion {
  const r = pick([2, 3, 4], rng);
  const b = pick([1, 2, 3], rng);
  const c = pick([-5, -3, 1, 4], rng);
  const wrongVal = (-r) * (-r) + b * (-r) + c;
  const trueVal = r * r + b * r + c;

  return {
    id: `trap-ply-${Date.now()}-${Math.floor(rng() * 1e5)}`,
    seedKey: `trap_ply_${r}_${b}_${c}`,
    nodeId: 'polynomials',
    mistakeCode: 'PLY-01',
    prompt: {
      en: `A student used the Remainder Theorem to find the remainder when $f(x) = x^2 + ${b}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}$ is divided by $(x - ${r})$. Tap the wrong step.`,
      zh: `一位同學運用餘式定理求 $f(x) = x^2 + ${b}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}$ 除以 $(x - ${r})$ 的餘數。請點按出錯步驟。`,
    },
    steps: [
      {
        lineNumber: 1,
        latex: `f(x) = x^2 + ${b}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}`,
        note: { en: 'Given polynomial', zh: '題目多項式' },
        isTrap: false,
        validReason: { en: 'Step 1 copies f(x) accurately.', zh: '步驟 1 正確列出 f(x)。' },
      },
      {
        lineNumber: 2,
        latex: `\\text{Remainder} = f(-${r})`,
        note: { en: 'Apply Remainder Theorem', zh: '套用餘式定理' },
        isTrap: true,
      },
      {
        lineNumber: 3,
        latex: `= (-${r})^2 + ${b}(-${r}) ${c >= 0 ? '+' : '-'} ${Math.abs(c)} = ${wrongVal}`,
        note: { en: 'Evaluate substitution', zh: '計算代入結果' },
        isTrap: false,
        validReason: {
          en: `The arithmetic for f(-${r}) = ${wrongVal} is accurate—the sign slip happened when picking what to substitute!`,
          zh: `計算 f(-${r}) = ${wrongVal} 的算術沒錯，問題在於代入值符號出錯！`,
        },
      },
    ],
    trapLineNumber: 2,
    correctedStepLatex: `\\text{Set } x - ${r} = 0 \\implies \\text{Remainder} = f(${r}) = ${trueVal}`,
    explanation: {
      en: `Dividing by $(x - ${r})$ means setting $x - ${r} = 0 \\implies x = +${r}$, so the remainder is $f(${r}) = ${trueVal}$, not $f(-${r})$.`,
      zh: `除以 $(x - ${r})$ 時應令 $x - ${r} = 0 \\implies x = +${r}$，故餘數為 $f(${r}) = ${trueVal}$，而非 $f(-${r})$。`,
    },
  };
}

function genVariationsTrap(rng: Rng): SpotTrapQuestion {
  const x1 = pick([2, 3, 4], rng);
  const y1 = pick([6, 8, 12], rng);
  const kTrue = x1 * y1;

  return {
    id: `trap-var-${Date.now()}-${Math.floor(rng() * 1e5)}`,
    seedKey: `trap_var_${x1}_${y1}`,
    nodeId: 'variations',
    mistakeCode: 'VAR-01',
    prompt: {
      en: `Given that $y$ varies **inversely** as $x$, and $y = ${y1}$ when $x = ${x1}$. A student set up the equation below. Spot the trap!`,
      zh: `已知 $y$ 隨 $x$ **反變**，且當 $x = ${x1}$ 時 $y = ${y1}$。請揪出下列解答中的錯誤步驟！`,
    },
    steps: [
      {
        lineNumber: 1,
        latex: `\\text{Let } y = kx \\quad (k \\neq 0)`,
        note: { en: 'Write variation model', zh: '設變分方程' },
        isTrap: true,
      },
      {
        lineNumber: 2,
        latex: `${y1} = k(${x1})`,
        note: { en: `Substitute x = ${x1}, y = ${y1}`, zh: `代入 x = ${x1}, y = ${y1}` },
        isTrap: false,
        validReason: {
          en: `Substituting x = ${x1} and y = ${y1} into their Step 1 formula matches Step 1—check Step 1 itself!`,
          zh: `將數值代入步驟 1 的算式沒有錯，問題出在最初的變分模型！`,
        },
      },
      {
        lineNumber: 3,
        latex: `k = ${formatFractionLatex(y1, x1)}`,
        note: { en: 'Solve for k', zh: '求常數 k' },
        isTrap: false,
        validReason: {
          en: 'Solving Step 2 algebraically is valid—the wrong model was set up at the very start.',
          zh: '由步驟 2 解出 k 的計算正確，錯誤發生在最開頭的設式。',
        },
      },
    ],
    trapLineNumber: 1,
    correctedStepLatex: `\\text{Let } y = \\dfrac{k}{x} \\implies k = (${x1})(${y1}) = ${kTrue}`,
    explanation: {
      en: `"Varies inversely as $x$" means $y = \\dfrac{k}{x}$ (so $xy = k = ${kTrue}$), NOT direct variation $y = kx$!`,
      zh: `「隨 $x$ 反變」應設 $y = \\dfrac{k}{x}$（即 $xy = k = ${kTrue}$），而非正變 $y = kx$！`,
    },
  };
}

function genCoordGeoTrap(rng: Rng): SpotTrapQuestion {
  const m = pick([2, 3, 4], rng);
  const c = pick([-5, -2, 3, 7], rng);
  const wrongPerp = formatFractionLatex(1, m);
  const truePerp = formatFractionLatex(-1, m);

  return {
    id: `trap-coo-${Date.now()}-${Math.floor(rng() * 1e5)}`,
    seedKey: `trap_coo_${m}_${c}`,
    nodeId: 'coordinate_geometry',
    mistakeCode: 'COO-02',
    prompt: {
      en: `Straight line $L_2$ is **perpendicular** to $L_1: y = ${m}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}$ and passes through $(0, 1)$. Tap the faulty step.`,
      zh: `直線 $L_2$ **垂直**於 $L_1: y = ${m}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}$ 且通過 $(0, 1)$。請點按出錯步驟。`,
    },
    steps: [
      {
        lineNumber: 1,
        latex: `\\text{Slope of } L_1:\\; m_1 = ${m}`,
        note: { en: 'Read slope from y = mx + c', zh: '由斜截式讀出斜率' },
        isTrap: false,
        validReason: {
          en: `Reading m_1 = ${m} from y = ${m}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)} is completely right.`,
          zh: `由斜截式讀出 $m_1 = ${m}$ 完全正確。`,
        },
      },
      {
        lineNumber: 2,
        latex: `\\text{Since } L_2 \\perp L_1,\\; m_2 = ${wrongPerp}`,
        note: { en: 'Find perpendicular slope', zh: '求垂直線斜率' },
        isTrap: true,
      },
      {
        lineNumber: 3,
        latex: `L_2:\\; y = ${wrongPerp}x + 1`,
        note: { en: 'Write equation with y-intercept 1', zh: '代入 y 截距 1 寫出方程' },
        isTrap: false,
        validReason: {
          en: 'Using y-intercept 1 in y = m_2 x + 1 is valid—check how m_2 was computed!',
          zh: '代入 y 截距 1 組成直線方程沒錯，錯在垂直線斜率 m_2！',
        },
      },
    ],
    trapLineNumber: 2,
    correctedStepLatex: `m_1 m_2 = -1 \\implies m_2 = ${truePerp}`,
    explanation: {
      en: `For perpendicular lines, $m_1 \\times m_2 = -1$, so take the **negative** reciprocal: $m_2 = ${truePerp}$, not $+${wrongPerp}$!`,
      zh: `兩直線互相垂直時 $m_1 \\times m_2 = -1$，必須取**負**倒數：$m_2 = ${truePerp}$，而非正數 ${wrongPerp}！`,
    },
  };
}

function genInequalitiesTrap(rng: Rng): SpotTrapQuestion {
  const a = pick([2, 3, 4], rng);
  const bound = pick([-4, -3, -2, 2, 3, 4], rng);
  const shift = randInt(3, 9, rng);
  const rhs = shift - a * bound;

  return {
    id: `trap-inq-${Date.now()}-${Math.floor(rng() * 1e5)}`,
    seedKey: `trap_inq_${a}_${bound}_${shift}`,
    nodeId: 'inequalities',
    mistakeCode: 'INQ-01',
    prompt: {
      en: `A student solved $-${a}x + ${shift} < ${rhs}$. Spot the classic HKDSE inequality trap!`,
      zh: `一位同學解不等式 $-${a}x + ${shift} < ${rhs}$。請揪出經典的 HKDSE 不等式陷阱！`,
    },
    steps: [
      {
        lineNumber: 1,
        latex: `-${a}x + ${shift} < ${rhs}`,
        note: { en: 'Original inequality', zh: '原不等式' },
        isTrap: false,
        validReason: { en: 'Step 1 is the given inequality.', zh: '步驟 1 為原題。' },
      },
      {
        lineNumber: 2,
        latex: `-${a}x < ${rhs - shift}`,
        note: { en: `Subtract ${shift} from both sides`, zh: `兩邊減去 ${shift}` },
        isTrap: false,
        validReason: {
          en: `Subtracting ${shift} from both sides preserves the inequality direction cleanly.`,
          zh: `兩邊同時減去 ${shift} 不會改變不等號方向，這步正確。`,
        },
      },
      {
        lineNumber: 3,
        latex: `x < ${bound}`,
        note: { en: `Divide both sides by -${a}`, zh: `兩邊同除以 -${a}` },
        isTrap: true,
      },
    ],
    trapLineNumber: 3,
    correctedStepLatex: `x > ${bound}`,
    explanation: {
      en: `Dividing both sides by a negative number ($-${a}$) MUST reverse the inequality sign from $<$ to $>$, giving $x > ${bound}$.`,
      zh: `不等式兩邊同除以負數（$-${a}$）時，必須把不等號由 $<$ 反轉為 $>$，正確解為 $x > ${bound}$。`,
    },
  };
}

const ALL_GENERATORS: Record<SkillNodeId, (rng: Rng) => SpotTrapQuestion> = {
  indices_subject: genIndicesTrap,
  factorization_percent: genFactorizationTrap,
  quadratic_equations: genQuadraticTrap,
  functions_graphs: genFunctionsTrap,
  polynomials: genPolynomialsTrap,
  variations: genVariationsTrap,
  coordinate_geometry: genCoordGeoTrap,
  inequalities: genInequalitiesTrap,
};

export function generateSpotTrapQuestion(
  nodeId: SkillNodeId,
  rng: Rng = Math.random
): SpotTrapQuestion {
  return ALL_GENERATORS[nodeId](rng);
}

/**
 * Generates a fresh 5-round set of distinct-topic Spot-the-Trap challenges.
 */
export function generateSpotTrapSet(
  count = 5,
  rng: Rng = Math.random
): SpotTrapQuestion[] {
  const allNodes = shuffle(Object.keys(ALL_GENERATORS) as SkillNodeId[], rng);
  const result: SpotTrapQuestion[] = [];
  for (let i = 0; i < count; i++) {
    const nodeId = allNodes[i % allNodes.length];
    result.push(generateSpotTrapQuestion(nodeId, rng));
  }
  return result;
}
