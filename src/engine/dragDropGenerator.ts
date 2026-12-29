import type {
  DragDropSlot,
  DragDropTile,
  QuestionSpec,
  SkillNodeId,
  Tier,
} from '../types';
import {
  formatFractionLatex,
  formatLinearFactor,
  formatPoly,
  gcd,
  pick,
  randInt,
  shuffle,
  type Rng,
} from './mathUtils';

function ensureUniqueTiles(
  required: DragDropTile[],
  distractors: DragDropTile[],
  rng: Rng,
  maxTotal = 6
): DragDropTile[] {
  const seenLatex = new Set<string>();
  const result: DragDropTile[] = [];

  for (const tile of required) {
    const key = tile.label ? `${tile.latex}|${tile.label.en}` : tile.latex;
    if (!seenLatex.has(key)) {
      seenLatex.add(key);
      result.push(tile);
    }
  }

  for (const tile of distractors) {
    if (result.length >= maxTotal) break;
    const key = tile.label ? `${tile.latex}|${tile.label.en}` : tile.latex;
    if (!seenLatex.has(key)) {
      seenLatex.add(key);
      result.push(tile);
    }
  }

  return shuffle(result, rng);
}

// ── 1. Indices & Change of Subject ────────────────────────────────────────────
function genIndicesSubjectDragDrop(tier: Tier, rng: Rng): QuestionSpec {
  if (tier <= 3) {
    // Simplify with positive indices: (x^a y^{-b})^k / (x^c y^d) = x^{ak - c} / y^{bk + d}
    const k = tier === 1 ? 2 : pick([2, 3], rng);
    const a = randInt(2, 4, rng);
    const b = randInt(1, 3, rng);
    const c = randInt(1, Math.max(1, a * k - 2), rng);
    const d = randInt(1, 3, rng);

    const numPow = a * k - c;
    const denPow = b * k + d;

    const correctNum: DragDropTile = { id: 't-num', latex: `x^{${numPow}}` };
    const correctDen: DragDropTile = { id: 't-den', latex: `y^{${denPow}}` };

    const addSlipPow = Math.max(1, a + k - c);
    const negSlipPow = Math.max(1, Math.abs(b * k - d));

    const distractors: DragDropTile[] = [
      { id: 'd-ind01', latex: `x^{${addSlipPow === numPow ? numPow + 2 : addSlipPow}}`, mistakeCode: 'IND-01' },
      { id: 'd-ind03', latex: `y^{-${denPow}}`, mistakeCode: 'IND-03' },
      { id: 'd-ind02', latex: `y^{${negSlipPow === denPow ? denPow + 2 : negSlipPow}}`, mistakeCode: 'IND-02' },
      { id: 'd-extra', latex: `x^{${numPow + c}}`, mistakeCode: 'IND-02' },
    ];

    const tiles = ensureUniqueTiles([correctNum, correctDen], distractors, rng, 6);
    const slots: DragDropSlot[] = [
      { id: 'slot-num', label: { en: 'Numerator', zh: '分子' }, acceptedTileIds: ['t-num'] },
      { id: 'slot-den', label: { en: 'Denominator', zh: '分母' }, acceptedTileIds: ['t-den'] },
    ];

    return {
      id: `dd-ind-${Date.now()}-${Math.floor(rng() * 1e6)}`,
      templateId: 'dd_indices_positive_fraction',
      seedKey: `dd_ind_frac_${a}_${b}_${k}_${c}_${d}`,
      nodeId: 'indices_subject',
      tier,
      format: 'drag_drop',
      topicTag: { en: 'Laws of Indices (Tile Builder)', zh: '指數定律（拼題）' },
      prompt: {
        en: `Simplify $\\dfrac{(x^{${a}} y^{-${b}})^{${k}}}{x^{${c}} y^{${d}}}$ and express your answer with positive indices.`,
        zh: `化簡 $\\dfrac{(x^{${a}} y^{-${b}})^{${k}}}{x^{${c}} y^{${d}}}$，並以正指數表示答案。`,
      },
      dragDrop: {
        instruction: {
          en: 'Tap or drag tiles into the numerator and denominator slots.',
          zh: '點按或拖放方塊至分子及分母格內。',
        },
        layout: 'fraction',
        slots,
        tiles,
      },
      answerType: 'expression',
      canonicalAnswer: `x^${numPow}/y^${denPow}`,
      canonicalLatex: `\\frac{x^{${numPow}}}{y^{${denPow}}}`,
      requiredForm: 'positive_indices',
      defaultMistakeCode: 'IND-01',
      conceptualNudge: {
        en: 'Multiply exponents inside the bracket by the outer power first, then subtract/add matching bases.',
        zh: '先將括號內各項指數乘以外層指數，再處理同底數的指數加減。',
      },
      checkpointPrompt: {
        en: `Check: $(x^{${a}})^{${k}} = x^{${a * k}}$ and $(y^{-${b}})^{${k}} = y^{-${b * k}}$. Where does a negative power move?`,
        zh: `檢查：$(x^{${a}})^{${k}} = x^{${a * k}}$ 而 $(y^{-${b}})^{${k}} = y^{-${b * k}}$，負指數應移至分子還是分母？`,
      },
      workedSteps: [
        {
          en: `Expand the outer power: $(x^{${a}} y^{-${b}})^{${k}} = x^{${a * k}} y^{-${b * k}}$.`,
          zh: `展開外層指數：$(x^{${a}} y^{-${b}})^{${k}} = x^{${a * k}} y^{-${b * k}}$。`,
        },
        {
          en: `Combine powers of $x$ and $y$: $x^{${a * k}-${c}} y^{-${b * k}-${d}} = x^{${numPow}} y^{-${denPow}}$.`,
          zh: `合併同底指數：$x^{${a * k}-${c}} y^{-${b * k}-${d}} = x^{${numPow}} y^{-${denPow}}$。`,
        },
        {
          en: `Write with positive indices: $\\dfrac{x^{${numPow}}}{y^{${denPow}}}$.`,
          zh: `寫成正指數形式：$\\dfrac{x^{${numPow}}}{y^{${denPow}}}$。`,
        },
      ],
    };
  }

  // Tiers 4–5: Change of Subject: make y the subject of ax - by = c (or ax + by = c)
  const a = pick([2, 3, 4, 5], rng);
  let b = pick([3, 4, 5, 7], rng);
  while (b === a || gcd(a, b) > 1) {
    b = pick([2, 3, 5, 7], rng);
  }
  const c = pick([5, 6, 7, 8, 9, 11], rng);
  const minusForm = tier === 5;

  const numLatex = minusForm ? `${a}x - ${c}` : `${c} - ${a}x`;
  const wrongSignLatex = minusForm ? `${a}x + ${c}` : `${c} + ${a}x`;
  const swappedSignLatex = minusForm ? `${c} - ${a}x` : `${a}x - ${c}`;

  const correctNum: DragDropTile = { id: 't-num', latex: numLatex };
  const correctDen: DragDropTile = { id: 't-den', latex: `${b}` };
  const distractors: DragDropTile[] = [
    { id: 'd-ind04-a', latex: wrongSignLatex, mistakeCode: 'IND-04' },
    { id: 'd-ind04-b', latex: swappedSignLatex, mistakeCode: 'IND-04' },
    { id: 'd-ind05-a', latex: `${a}`, mistakeCode: 'IND-05' },
    { id: 'd-ind05-b', latex: `-${b}`, mistakeCode: 'IND-04' },
  ];

  const tiles = ensureUniqueTiles([correctNum, correctDen], distractors, rng, 6);

  return {
    id: `dd-subj-${Date.now()}-${Math.floor(rng() * 1e6)}`,
    templateId: 'dd_change_of_subject_linear',
    seedKey: `dd_subj_${minusForm ? 'm' : 'p'}_${a}_${b}_${c}`,
    nodeId: 'indices_subject',
    tier,
    format: 'drag_drop',
    topicTag: { en: 'Change of Subject (Tile Builder)', zh: '主項變換（拼題）' },
    prompt: {
      en: `Make $y$ the subject of the formula $${a}x ${minusForm ? '-' : '+'} ${b}y = ${c}$.`,
      zh: `把公式 $${a}x ${minusForm ? '-' : '+'} ${b}y = ${c}$ 的主項變換為 $y$。`,
    },
    dragDrop: {
      instruction: {
        en: 'Assemble $y = \\dfrac{\\text{Numerator}}{\\text{Denominator}}$ by tapping or dragging tiles.',
        zh: '點按或拖放方塊，組成 $y = \\dfrac{\\text{分子}}{\\text{分母}}$。',
      },
      layout: 'fraction',
      slots: [
        { id: 'slot-num', label: { en: 'Numerator of y =', zh: 'y = 的分子' }, acceptedTileIds: ['t-num'] },
        { id: 'slot-den', label: { en: 'Denominator of y =', zh: 'y = 的分母' }, acceptedTileIds: ['t-den'] },
      ],
      tiles,
    },
    answerType: 'equation_subject',
    canonicalAnswer: `y=(${numLatex})/${b}`,
    canonicalLatex: `y = \\frac{${numLatex}}{${b}}`,
    requiredForm: 'subject_isolated',
    subjectVariable: 'y',
    defaultMistakeCode: 'IND-04',
    conceptualNudge: {
      en: 'Isolate the $y$-term cleanly on one side with a positive coefficient, then divide both sides by its coefficient.',
      zh: '先把含 $y$ 的項移至等號一邊（令係數為正），再把兩邊同除以該係數。',
    },
    checkpointPrompt: {
      en: minusForm
        ? `When moving $-${b}y$ to the right and $${c}$ to the left, what sign does $${c}$ get?`
        : `When moving $${a}x$ across the equals sign, does it become $+${a}x$ or $-${a}x$?`,
      zh: minusForm
        ? `把 $-${b}y$ 移去右邊、$${c}$ 移去左邊時，兩項的符號會怎樣變？`
        : `把 $${a}x$ 移項到等號右邊時，符號應變為 $+${a}x$ 還是 $-${a}x$？`,
    },
    workedSteps: [
      {
        en: minusForm
          ? `Transpose terms: $${a}x - ${c} = ${b}y$.`
          : `Subtract $${a}x$ from both sides: $${b}y = ${c} - ${a}x$.`,
        zh: minusForm
          ? `移項得：$${a}x - ${c} = ${b}y$。`
          : `兩邊減去 $${a}x$：$${b}y = ${c} - ${a}x$。`,
      },
      {
        en: `Divide both sides by $${b}$: $y = \\dfrac{${numLatex}}{${b}}$.`,
        zh: `兩邊同除以 $${b}$：$y = \\dfrac{${numLatex}}{${b}}$。`,
      },
    ],
  };
}

// ── 2. Factorization & Percentages ────────────────────────────────────────────
function genFactorizationDragDrop(tier: Tier, rng: Rng): QuestionSpec {
  if (tier <= 2) {
    // Monic quadratic x^2 + (p+q)x + pq = (x+p)(x+q) with order-insensitive slots!
    const pool = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
    const p = pick(pool, rng);
    const q = pick(
      pool.filter((v) => v !== p && v !== -p),
      rng
    );
    const b = p + q;
    const c = p * q;
    const expr = formatPoly([1, b, c]);

    const f1 = formatLinearFactor(1, p);
    const f2 = formatLinearFactor(1, q);

    const req: DragDropTile[] = [
      { id: 't-f1', latex: f1 },
      { id: 't-f2', latex: f2 },
    ];
    const distractors: DragDropTile[] = [
      { id: 'd-fac02-1', latex: formatLinearFactor(1, -p), mistakeCode: 'FAC-02' },
      { id: 'd-fac02-2', latex: formatLinearFactor(1, -q), mistakeCode: 'FAC-02' },
      { id: 'd-fac01', latex: formatLinearFactor(1, p + q), mistakeCode: 'FAC-01' },
      { id: 'd-fac03', latex: formatLinearFactor(2, p), mistakeCode: 'FAC-02' },
    ];

    const tiles = ensureUniqueTiles(req, distractors, rng, 6);

    return {
      id: `dd-fac-monic-${Date.now()}-${Math.floor(rng() * 1e6)}`,
      templateId: 'dd_factor_monic_quadratic',
      seedKey: `dd_fac_monic_${Math.min(p, q)}_${Math.max(p, q)}`,
      nodeId: 'factorization_percent',
      tier,
      format: 'drag_drop',
      topicTag: { en: 'Factorization (Tile Builder)', zh: '因式分解（拼題）' },
      prompt: {
        en: `Factorize $${expr}$ completely.`,
        zh: `因式分解 $${expr}$。`,
      },
      dragDrop: {
        instruction: {
          en: 'Place the two linear factors into the slots (either order is accepted).',
          zh: '把兩個一次因式放入方格內（先後次序不限）。',
        },
        layout: 'inline',
        slots: [
          {
            id: 'slot-f1',
            acceptedTileIds: ['t-f1', 't-f2'],
            orderInsensitiveGroup: 'factors',
          },
          {
            id: 'slot-f2',
            acceptedTileIds: ['t-f1', 't-f2'],
            orderInsensitiveGroup: 'factors',
          },
        ],
        tiles,
      },
      answerType: 'expression',
      canonicalAnswer: `${f1}${f2}`,
      canonicalLatex: `${f1}${f2}`,
      requiredForm: 'fully_factorized',
      expectedFactorCount: 2,
      defaultMistakeCode: 'FAC-02',
      conceptualNudge: {
        en: `Find two integers whose sum is $${b}$ and whose product is $${c}$.`,
        zh: `找出兩個整數，使其和為 $${b}$、積為 $${c}$。`,
      },
      checkpointPrompt: {
        en: `Check the sign of the middle term ($${b}x$) and constant term ($${c}$) when expanding your two brackets.`,
        zh: `展開你的兩個括號，檢查中間項 ($${b}x$) 及常數項 ($${c}$) 的正負號是否吻合。`,
      },
      workedSteps: [
        {
          en: `We need two numbers that add to $${b}$ and multiply to $${c}$: they are $${p}$ and $${q}$.`,
          zh: `尋找兩數之和為 $${b}$、之積為 $${c}$，得 $${p}$ 與 $${q}$。`,
        },
        {
          en: `Therefore, $${expr} = ${f1}${f2}$.`,
          zh: `因此，${expr} = ${f1}${f2}。`,
        },
      ],
    };
  }

  if (tier === 3) {
    // Common factor + Difference of Two Squares: k x^2 - k a^2 = k (x - a)(x + a)
    const k = pick([2, 3, 5], rng);
    const a = pick([2, 3, 4, 5], rng);
    const expr = `${k}x^2 - ${k * a * a}`;

    const req: DragDropTile[] = [
      { id: 't-k', latex: `${k}` },
      { id: 't-f1', latex: `(x - ${a})` },
      { id: 't-f2', latex: `(x + ${a})` },
    ];
    const distractors: DragDropTile[] = [
      { id: 'd-fac01', latex: `(x^2 - ${a * a})`, mistakeCode: 'FAC-01' },
      { id: 'd-fac02', latex: `(x - ${a * a})`, mistakeCode: 'FAC-02' },
      { id: 'd-fac03', latex: `${k * a}`, mistakeCode: 'FAC-03' },
    ];
    const tiles = ensureUniqueTiles(req, distractors, rng, 6);

    return {
      id: `dd-fac-dots-${Date.now()}-${Math.floor(rng() * 1e6)}`,
      templateId: 'dd_factor_gcf_dots',
      seedKey: `dd_fac_dots_${k}_${a}`,
      nodeId: 'factorization_percent',
      tier,
      format: 'drag_drop',
      topicTag: { en: 'Factorization (Tile Builder)', zh: '因式分解（拼題）' },
      prompt: {
        en: `Factorize $${expr}$ completely.`,
        zh: `因式分解 $${expr}$。`,
      },
      dragDrop: {
        instruction: {
          en: 'Extract the common factor first, then place the two linear factors (order flexible).',
          zh: '先抽出公因數，再放入兩個一次因式（次序不限）。',
        },
        layout: 'inline',
        slots: [
          { id: 'slot-gcf', label: { en: 'Common Factor', zh: '公因數' }, acceptedTileIds: ['t-k'] },
          {
            id: 'slot-f1',
            label: { en: 'Factor 1', zh: '因式 1' },
            acceptedTileIds: ['t-f1', 't-f2'],
            orderInsensitiveGroup: 'dots_factors',
          },
          {
            id: 'slot-f2',
            label: { en: 'Factor 2', zh: '因式 2' },
            acceptedTileIds: ['t-f1', 't-f2'],
            orderInsensitiveGroup: 'dots_factors',
          },
        ],
        tiles,
      },
      answerType: 'expression',
      canonicalAnswer: `${k}(x-${a})(x+${a})`,
      canonicalLatex: `${k}(x - ${a})(x + ${a})`,
      requiredForm: 'fully_factorized',
      expectedFactorCount: 3,
      defaultMistakeCode: 'FAC-01',
      conceptualNudge: {
        en: 'Always pull out the greatest common factor first, then check for $a^2 - b^2 = (a-b)(a+b)$.',
        zh: '切記先抽公因數，再檢查能否套用平方差公式 $a^2 - b^2 = (a-b)(a+b)$。',
      },
      checkpointPrompt: {
        en: `After taking out $${k}$, can $x^2 - ${a * a}$ be factorized further?`,
        zh: `抽出公因數 $${k}$ 後，$x^2 - ${a * a}$ 是否還能繼續分解？`,
      },
      workedSteps: [
        {
          en: `Take out the common factor $${k}$: $${expr} = ${k}(x^2 - ${a * a})$.`,
          zh: `抽出公因數 $${k}$：$${expr} = ${k}(x^2 - ${a * a})$。`,
        },
        {
          en: `Apply difference of two squares: $${k}(x - ${a})(x + ${a})$.`,
          zh: `套用平方差公式：$${k}(x - ${a})(x + ${a})$。`,
        },
      ],
    };
  }

  // Tiers 4–5: Non-monic cross-method (ax + b)(x + c)
  const a = pick([2, 3], rng);
  const bPool = [-5, -3, -1, 1, 3, 5].filter((v) => gcd(a, Math.abs(v)) === 1);
  const b = pick(bPool, rng);
  const c = pick([-5, -4, -2, 2, 4, 5].filter((v) => a * v + b !== 0 && v !== b), rng);

  const mid = a * c + b;
  const constTerm = b * c;
  const expr = formatPoly([a, mid, constTerm]);
  const f1 = formatLinearFactor(a, b);
  const f2 = formatLinearFactor(1, c);

  const req: DragDropTile[] = [
    { id: 't-f1', latex: f1 },
    { id: 't-f2', latex: f2 },
  ];
  const distractors: DragDropTile[] = [
    { id: 'd-fac02-1', latex: formatLinearFactor(a, -b), mistakeCode: 'FAC-02' },
    { id: 'd-fac02-2', latex: formatLinearFactor(1, -c), mistakeCode: 'FAC-02' },
    { id: 'd-fac02-3', latex: formatLinearFactor(a, c), mistakeCode: 'FAC-02' },
    { id: 'd-fac02-4', latex: formatLinearFactor(1, b), mistakeCode: 'FAC-02' },
  ];

  const tiles = ensureUniqueTiles(req, distractors, rng, 6);

  return {
    id: `dd-fac-nonmonic-${Date.now()}-${Math.floor(rng() * 1e6)}`,
    templateId: 'dd_factor_nonmonic_cross',
    seedKey: `dd_fac_nm_${a}_${b}_${c}`,
    nodeId: 'factorization_percent',
    tier,
    format: 'drag_drop',
    topicTag: { en: 'Cross-Method Factorization (Tile Builder)', zh: '十字相乘法（拼題）' },
    prompt: {
      en: `Factorize $${expr}$ completely.`,
      zh: `因式分解 $${expr}$。`,
    },
    dragDrop: {
      instruction: {
        en: 'Select or drag the two factors into the slots (either order works).',
        zh: '點按或拖放兩個因式方塊至格內（次序不限）。',
      },
      layout: 'inline',
      slots: [
        {
          id: 'slot-f1',
          acceptedTileIds: ['t-f1', 't-f2'],
          orderInsensitiveGroup: 'cross_factors',
        },
        {
          id: 'slot-f2',
          acceptedTileIds: ['t-f1', 't-f2'],
          orderInsensitiveGroup: 'cross_factors',
        },
      ],
      tiles,
    },
    answerType: 'expression',
    canonicalAnswer: `${f1}${f2}`,
    canonicalLatex: `${f1}${f2}`,
    requiredForm: 'fully_factorized',
    expectedFactorCount: 2,
    defaultMistakeCode: 'FAC-02',
    conceptualNudge: {
      en: `Use the cross method so that the outer + inner $x$-terms combine to $${mid}x$.`,
      zh: `利用十字相乘法，確保交叉相乘後的中間項之和為 $${mid}x$。`,
    },
    checkpointPrompt: {
      en: `Check cross product: $(${a}x)(${c}) + (${b})(x) = ${a * c}x ${b >= 0 ? '+' : ''}${b}x = ${mid}x$.`,
      zh: `核對交叉項：$(${a}x)(${c}) + (${b})(x) = ${a * c}x ${b >= 0 ? '+' : ''}${b}x = ${mid}x$。`,
    },
    workedSteps: [
      {
        en: `Split $${a}x^2$ as $(${a}x)(x)$ and $${constTerm}$ as $(${b})(${c})$ so the cross sum is $${mid}x$.`,
        zh: `將 $${a}x^2$ 拆成 $(${a}x)(x)$，將 $${constTerm}$ 拆成 $(${b})(${c})$，交叉和為 $${mid}x$。`,
      },
      {
        en: `Thus $${expr} = ${f1}${f2}$.`,
        zh: `故 $${expr} = ${f1}${f2}$。`,
      },
    ],
  };
}

// ── 3. Quadratic Equations ────────────────────────────────────────────────────
function genQuadraticDragDrop(tier: Tier, rng: Rng): QuestionSpec {
  if (tier === 3) {
    // Classic HKDSE trap: a x^2 = b x -> x(ax - b) = 0 (never drop x = 0!)
    const a = pick([1, 2, 3], rng);
    const root2 = pick([-5, -4, -3, -2, 2, 3, 4, 5], rng);
    const rhsCoeff = a * root2;
    const eqLatex = `${a === 1 ? '' : a}x^2 = ${rhsCoeff}x`;

    const req: DragDropTile[] = [
      { id: 't-r1', latex: '0' },
      { id: 't-r2', latex: `${root2}` },
    ];
    const distractors: DragDropTile[] = [
      { id: 'd-qud01', latex: `${-root2}`, mistakeCode: 'QUD-01' },
      { id: 'd-qud02', latex: `${rhsCoeff === root2 ? root2 + 1 : rhsCoeff}`, mistakeCode: 'QUD-02' },
      { id: 'd-extra', latex: '1', mistakeCode: 'QUD-02' },
      { id: 'd-extra2', latex: `${-rhsCoeff === -root2 ? -root2 - 1 : -rhsCoeff}`, mistakeCode: 'QUD-01' },
    ];
    const tiles = ensureUniqueTiles(req, distractors, rng, 6);

    return {
      id: `dd-qud-zero-${Date.now()}-${Math.floor(rng() * 1e6)}`,
      templateId: 'dd_quad_common_factor_zero',
      seedKey: `dd_qud_zero_${a}_${root2}`,
      nodeId: 'quadratic_equations',
      tier,
      format: 'drag_drop',
      topicTag: { en: 'Quadratic Roots (Tile Builder)', zh: '一元二次方程（拼題）' },
      prompt: {
        en: `Solve the equation $${eqLatex}$.`,
        zh: `解方程 $${eqLatex}$。`,
      },
      dragDrop: {
        instruction: {
          en: 'Place both roots into the slots (order does not matter). Watch out for dropped roots!',
          zh: '把方程的兩個根放入方格內（次序不限），切勿漏掉 $x=0$！',
        },
        layout: 'inline',
        slots: [
          { id: 'slot-r1', prefixLatex: 'x =', acceptedTileIds: ['t-r1', 't-r2'], orderInsensitiveGroup: 'roots' },
          { id: 'slot-r2', prefixLatex: '\\text{or } x =', acceptedTileIds: ['t-r1', 't-r2'], orderInsensitiveGroup: 'roots' },
        ],
        tiles,
      },
      answerType: 'roots_set',
      canonicalAnswer: `0,${root2}`,
      canonicalLatex: `x = 0 \\text{ or } x = ${root2}`,
      requiredForm: 'none',
      defaultMistakeCode: 'QUD-02',
      conceptualNudge: {
        en: 'Never divide both sides by $x$ directly—move all terms to one side and factor out $x$.',
        zh: '切勿把兩邊直接除以 $x$！應先將所有項移到同一邊，再抽出公因式 $x$。',
      },
      checkpointPrompt: {
        en: `Move $${rhsCoeff}x$ to the left: $${a === 1 ? '' : a}x^2 ${rhsCoeff > 0 ? '-' : '+'} ${Math.abs(rhsCoeff)}x = 0$. What happens if $x = 0$?`,
        zh: `把 $${rhsCoeff}x$ 移至左邊得 $${a === 1 ? '' : a}x^2 ${rhsCoeff > 0 ? '-' : '+'} ${Math.abs(rhsCoeff)}x = 0$，代入 $x = 0$ 成立嗎？`,
      },
      workedSteps: [
        {
          en: `Rearrange to zero RHS: $${a === 1 ? '' : a}x^2 ${rhsCoeff > 0 ? '-' : '+'} ${Math.abs(rhsCoeff)}x = 0$.`,
          zh: `移項令右方等於 0：$${a === 1 ? '' : a}x^2 ${rhsCoeff > 0 ? '-' : '+'} ${Math.abs(rhsCoeff)}x = 0$。`,
        },
        {
          en: `Factor out $x$: $x(${a === 1 ? '' : a}x ${rhsCoeff > 0 ? '-' : '+'} ${Math.abs(rhsCoeff)}) = 0 \\implies x = 0 \\text{ or } x = ${root2}$.`,
          zh: `抽出公因式 $x$：$x(${a === 1 ? '' : a}x ${rhsCoeff > 0 ? '-' : '+'} ${Math.abs(rhsCoeff)}) = 0 \\implies x = 0 \\text{ 或 } x = ${root2}$。`,
        },
      ],
    };
  }

  // Tiers 1, 2, 4, 5: Distinct non-zero integer roots (Tier 4-5 has non-zero RHS)
  const pool = [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6];
  const r1 = pick(pool, rng);
  const r2 = pick(
    pool.filter((v) => v !== r1 && v !== -r1),
    rng
  );
  const B = -(r1 + r2);
  const C = r1 * r2;
  const shiftD = tier >= 4 ? pick([3, 4, 5, 6], rng) : 0;

  const lhsPoly = formatPoly([1, B, C + shiftD]);
  const eqLatex = `${lhsPoly} = ${shiftD}`;

  const req: DragDropTile[] = [
    { id: 't-r1', latex: `${r1}` },
    { id: 't-r2', latex: `${r2}` },
  ];
  const distractors: DragDropTile[] = [
    { id: 'd-qud01-1', latex: `${-r1}`, mistakeCode: 'QUD-01' },
    { id: 'd-qud01-2', latex: `${-r2}`, mistakeCode: 'QUD-01' },
    { id: 'd-qud04', latex: `${r1 + r2}`, mistakeCode: 'QUD-04' },
    { id: 'd-extra', latex: '0', mistakeCode: 'QUD-02' },
  ];
  const tiles = ensureUniqueTiles(req, distractors, rng, 6);

  return {
    id: `dd-qud-roots-${Date.now()}-${Math.floor(rng() * 1e6)}`,
    templateId: tier >= 4 ? 'dd_quad_nonzero_rhs' : 'dd_quad_standard_roots',
    seedKey: `dd_qud_${Math.min(r1, r2)}_${Math.max(r1, r2)}_${shiftD}`,
    nodeId: 'quadratic_equations',
    tier,
    format: 'drag_drop',
    topicTag: { en: 'Quadratic Equations (Tile Builder)', zh: '一元二次方程（拼題）' },
    prompt: {
      en: `Solve the quadratic equation $${eqLatex}$.`,
      zh: `解一元二次方程 $${eqLatex}$。`,
    },
    dragDrop: {
      instruction: {
        en: 'Place both solutions into the slots (either order is accepted).',
        zh: '點按或拖放兩個解至方格內（先後次序不限）。',
      },
      layout: 'inline',
      slots: [
        { id: 'slot-r1', prefixLatex: 'x =', acceptedTileIds: ['t-r1', 't-r2'], orderInsensitiveGroup: 'roots' },
        { id: 'slot-r2', prefixLatex: '\\text{or } x =', acceptedTileIds: ['t-r1', 't-r2'], orderInsensitiveGroup: 'roots' },
      ],
      tiles,
    },
    answerType: 'roots_set',
    canonicalAnswer: `${r1},${r2}`,
    canonicalLatex: `x = ${r1} \\text{ or } x = ${r2}`,
    requiredForm: 'none',
    defaultMistakeCode: tier >= 4 ? 'QUD-04' : 'QUD-01',
    conceptualNudge: {
      en:
        shiftD > 0
          ? 'First move every term to the left so the right-hand side is $0$, then factorize.'
          : 'Factorize into $(x - r_1)(x - r_2) = 0$ and set each factor equal to $0$.',
      zh:
        shiftD > 0
          ? '先把所有項移至左邊令右邊等於 $0$，然後再進行因式分解。'
          : '先因式分解成 $(x - r_1)(x - r_2) = 0$，再令每個因式等於 $0$。',
    },
    checkpointPrompt: {
      en: `Watch the sign flip: if $(x ${-r1 >= 0 ? '+' : '-'} ${Math.abs(r1)}) = 0$, then $x = ${r1}$.`,
      zh: `留意正負號轉換：若 $(x ${-r1 >= 0 ? '+' : '-'} ${Math.abs(r1)}) = 0$，則 $x = ${r1}$。`,
    },
    workedSteps: [
      {
        en: `Rewrite in standard form: $${formatPoly([1, B, C])} = 0$.`,
        zh: `化成標準式：$${formatPoly([1, B, C])} = 0$。`,
      },
      {
        en: `Factorize: $${formatLinearFactor(1, -r1)}${formatLinearFactor(1, -r2)} = 0 \\implies x = ${r1} \\text{ or } x = ${r2}$.`,
        zh: `因式分解：$${formatLinearFactor(1, -r1)}${formatLinearFactor(1, -r2)} = 0 \\implies x = ${r1} \\text{ 或 } x = ${r2}$。`,
      },
    ],
  };
}

// ── 4. Functions & Graphs ─────────────────────────────────────────────────────
function genFunctionsDragDrop(tier: Tier, rng: Rng): QuestionSpec {
  const a = pick([-2, -1, 1, 2], rng);
  const h = pick([-4, -3, -2, -1, 1, 2, 3, 4], rng);
  const k = pick([-5, -3, -2, 2, 3, 5].filter((v) => v !== h && v !== -h), rng);

  const aLead = a === 1 ? '' : a === -1 ? '-' : `${a}`;
  const xPart = h > 0 ? `(x - ${h})^2` : `(x + ${Math.abs(h)})^2`;
  const kPart = k > 0 ? ` + ${k}` : ` - ${Math.abs(k)}`;
  const eqLatex = `y = ${aLead}${xPart}${kPart}`;

  const opensUp = a > 0;
  const openTile: DragDropTile = {
    id: 't-open',
    latex: opensUp ? '\\cup' : '\\cap',
    label: opensUp
      ? { en: 'Upward (Minimum)', zh: '向上（極小值）' }
      : { en: 'Downward (Maximum)', zh: '向下（極大值）' },
  };
  const wrongOpenTile: DragDropTile = {
    id: 'd-fun04-open',
    latex: opensUp ? '\\cap' : '\\cup',
    label: opensUp
      ? { en: 'Downward (Maximum)', zh: '向下（極大值）' }
      : { en: 'Upward (Minimum)', zh: '向上（極小值）' },
    mistakeCode: 'FUN-04',
  };

  const vertexTile: DragDropTile = { id: 't-vertex', latex: `(${h}, ${k})` };
  const axisTile: DragDropTile = { id: 't-axis', latex: `x = ${h}` };

  const req: DragDropTile[] = tier >= 3 ? [openTile, vertexTile, axisTile] : [vertexTile, axisTile];
  const distractors: DragDropTile[] = [
    ...(tier >= 3 ? [wrongOpenTile] : []),
    { id: 'd-fun03-v', latex: `(${-h}, ${k})`, mistakeCode: 'FUN-03' },
    { id: 'd-fun03-a', latex: `x = ${-h}`, mistakeCode: 'FUN-03' },
    { id: 'd-fun04-y', latex: `y = ${k}`, mistakeCode: 'FUN-04' },
    { id: 'd-fun03-swap', latex: `(${k}, ${h})`, mistakeCode: 'FUN-03' },
  ];

  const tiles = ensureUniqueTiles(req, distractors, rng, tier >= 3 ? 7 : 6);
  const slots: DragDropSlot[] =
    tier >= 3
      ? [
          { id: 'slot-open', label: { en: 'Opening Direction', zh: '開口方向' }, acceptedTileIds: ['t-open'] },
          { id: 'slot-vertex', label: { en: 'Vertex Coordinates', zh: '頂點坐標' }, acceptedTileIds: ['t-vertex'] },
          { id: 'slot-axis', label: { en: 'Axis of Symmetry', zh: '對稱軸方程' }, acceptedTileIds: ['t-axis'] },
        ]
      : [
          { id: 'slot-vertex', label: { en: 'Vertex Coordinates', zh: '頂點坐標' }, acceptedTileIds: ['t-vertex'] },
          { id: 'slot-axis', label: { en: 'Axis of Symmetry', zh: '對稱軸方程' }, acceptedTileIds: ['t-axis'] },
        ];

  return {
    id: `dd-fun-vtx-${Date.now()}-${Math.floor(rng() * 1e6)}`,
    templateId: 'dd_quadratic_vertex_features',
    seedKey: `dd_fun_${a}_${h}_${k}_${tier >= 3 ? 3 : 2}`,
    nodeId: 'functions_graphs',
    tier,
    format: 'drag_drop',
    topicTag: { en: 'Quadratic Graph Features (Tile Builder)', zh: '二次函數圖像特徵（拼題）' },
    prompt: {
      en: `Consider the quadratic graph $${eqLatex}$ sketched below. Match each key feature.`,
      zh: `考慮下圖所示的二次函數圖像 $${eqLatex}$，配對各項主要特徵。`,
    },
    diagram: {
      kind: 'quadratic_parabola',
      a,
      h,
      k,
      equationLatex: eqLatex,
      hideNumericTicks: true,
      showVertex: true,
      vertexLabel: 'V',
    },
    dragDrop: {
      instruction: {
        en: 'Tap or drag the matching tile into each graph property slot.',
        zh: '點按或拖放對應方塊至各項圖像特徵格內。',
      },
      layout: 'labeled_rows',
      slots,
      tiles,
    },
    answerType: 'coordinate',
    canonicalAnswer: `(${h},${k})`,
    canonicalLatex: `(${h}, ${k}),\\; x = ${h}`,
    requiredForm: 'none',
    defaultMistakeCode: 'FUN-03',
    conceptualNudge: {
      en: 'Compare with vertex form $y = a(x - h)^2 + k$: the vertex is $(h, k)$ and the axis of symmetry is $x = h$.',
      zh: '對照頂點式 $y = a(x - h)^2 + k$：頂點為 $(h, k)$，對稱軸為 $x = h$。',
    },
    checkpointPrompt: {
      en: `What value of $x$ makes $${xPart} = 0$? That gives the $x$-coordinate of the vertex.`,
      zh: `哪一個 $x$ 值令 $${xPart} = 0$？那就是頂點的 $x$ 坐標！`,
    },
    workedSteps: [
      {
        en: `Since $a = ${a} ${opensUp ? '> 0' : '< 0'}$, the parabola opens ${opensUp ? 'upward' : 'downward'}.`,
        zh: `由於 $a = ${a} ${opensUp ? '> 0' : '< 0'}$，拋物線開口${opensUp ? '向上' : '向下'}。`,
      },
      {
        en: `Setting $${h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`} = 0$ gives $x = ${h}$, so the vertex is $(${h}, ${k})$ and axis of symmetry is $x = ${h}$.`,
        zh: `令 $${h > 0 ? `x - ${h}` : `x + ${Math.abs(h)}`} = 0$ 得 $x = ${h}$，故頂點為 $(${h}, ${k})$，對稱軸為 $x = ${h}$。`,
      },
    ],
  };
}

// ── 5. Polynomials ────────────────────────────────────────────────────────────
function genPolynomialsDragDrop(tier: Tier, rng: Rng): QuestionSpec {
  const r = pick([-3, -2, -1, 1, 2, 3], rng);
  const a = pick([1, 2], rng);
  const b = pick([-3, -2, -1, 1, 2, 3], rng);
  const c = pick([-4, -2, 1, 3, 5], rng);
  const polyLatex = tier <= 2 ? formatPoly([a, b, c]) : formatPoly([1, a, b, c]);
  const evalFn = (x: number) =>
    tier <= 2 ? a * x * x + b * x + c : x * x * x + a * x * x + b * x + c;

  const rem = evalFn(r);
  const wrongSignRem = evalFn(-r);
  const divisorLatex = formatLinearFactor(1, -r);

  const req: DragDropTile[] = [
    { id: 't-sub', latex: `x = ${r}` },
    { id: 't-rem', latex: `${rem}` },
  ];
  const distractors: DragDropTile[] = [
    { id: 'd-ply01-sub', latex: `x = ${-r}`, mistakeCode: 'PLY-01' },
    {
      id: 'd-ply01-rem',
      latex: `${wrongSignRem === rem ? rem + 4 : wrongSignRem}`,
      mistakeCode: 'PLY-01',
    },
    { id: 'd-ply02-rem', latex: `${-rem === rem ? rem + 2 : -rem}`, mistakeCode: 'PLY-02' },
    { id: 'd-ply02-c', latex: `${c === rem ? rem - 3 : c}`, mistakeCode: 'PLY-02' },
  ];

  const tiles = ensureUniqueTiles(req, distractors, rng, 6);

  return {
    id: `dd-ply-rem-${Date.now()}-${Math.floor(rng() * 1e6)}`,
    templateId: 'dd_remainder_theorem_steps',
    seedKey: `dd_ply_${tier <= 2 ? 2 : 3}_${r}_${a}_${b}_${c}`,
    nodeId: 'polynomials',
    tier,
    format: 'drag_drop',
    topicTag: { en: 'Remainder Theorem (Tile Builder)', zh: '餘式定理（拼題）' },
    prompt: {
      en: `Let $f(x) = ${polyLatex}$. Find the value to substitute and the remainder when $f(x)$ is divided by $${divisorLatex}$.`,
      zh: `設 $f(x) = ${polyLatex}$。當 $f(x)$ 除以 $${divisorLatex}$ 時，配對代入值及餘數。`,
    },
    dragDrop: {
      instruction: {
        en: 'Place the correct substitution value and resulting remainder into the slots.',
        zh: '把正確的代入值及求得的餘數放入方格內。',
      },
      layout: 'labeled_rows',
      slots: [
        { id: 'slot-sub', label: { en: 'Substitute into f(x)', zh: '代入 f(x) 的數值' }, acceptedTileIds: ['t-sub'] },
        { id: 'slot-rem', label: { en: 'Remainder', zh: '餘數' }, acceptedTileIds: ['t-rem'] },
      ],
      tiles,
    },
    answerType: 'numeric',
    canonicalAnswer: `${rem}`,
    canonicalLatex: `x = ${r},\\; \\text{Remainder} = ${rem}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'PLY-01',
    conceptualNudge: {
      en: `By the Remainder Theorem, dividing by $${divisorLatex}$ means setting $${divisorLatex} = 0$ first.`,
      zh: `根據餘式定理，除以 $${divisorLatex}$ 時應先解 $${divisorLatex} = 0$。`,
    },
    checkpointPrompt: {
      en: `Careful with brackets if substituting a negative number: $(-2)^2 = +4$, not $-4$!`,
      zh: `代入負數時切記加括號：例如 $(-2)^2 = +4$，而非 $-4$！`,
    },
    workedSteps: [
      {
        en: `Set $${divisorLatex} = 0 \\implies x = ${r}$.`,
        zh: `令 $${divisorLatex} = 0 \\implies x = ${r}$。`,
      },
      {
        en: `Remainder $= f(${r}) = ${rem}$.`,
        zh: `餘數 $= f(${r}) = ${rem}$。`,
      },
    ],
  };
}

// ── 6. Variations ─────────────────────────────────────────────────────────────
function genVariationsDragDrop(tier: Tier, rng: Rng): QuestionSpec {
  if (tier <= 2) {
    // Direct square variation: y varies directly as x^2
    const k = pick([2, 3, 4, 5], rng);
    const x1 = pick([2, 3], rng);
    const y1 = k * x1 * x1;
    const x2 = x1 === 2 ? pick([3, 4, 5], rng) : pick([2, 4, 5], rng);
    const y2 = k * x2 * x2;
    const linearTrap = Math.round((y1 / x1) * x2);

    const req: DragDropTile[] = [
      { id: 't-eq', latex: 'y = kx^2' },
      { id: 't-val', latex: `${y2}` },
    ];
    const distractors: DragDropTile[] = [
      { id: 'd-var02-eq', latex: 'y = kx', mistakeCode: 'VAR-02' },
      { id: 'd-var01-eq', latex: 'y = \\frac{k}{x^2}', mistakeCode: 'VAR-01' },
      {
        id: 'd-var02-val',
        latex: `${linearTrap === y2 ? y2 + k : linearTrap}`,
        mistakeCode: 'VAR-02',
      },
      { id: 'd-var01-val', latex: `${k * x2}`, mistakeCode: 'VAR-02' },
    ];
    const tiles = ensureUniqueTiles(req, distractors, rng, 6);

    return {
      id: `dd-var-dir-${Date.now()}-${Math.floor(rng() * 1e6)}`,
      templateId: 'dd_variation_direct_sq',
      seedKey: `dd_var_dir_${k}_${x1}_${x2}`,
      nodeId: 'variations',
      tier,
      format: 'drag_drop',
      topicTag: { en: 'Direct Variation (Tile Builder)', zh: '正變（拼題）' },
      prompt: {
        en: `It is given that $y$ varies directly as $x^2$. When $x = ${x1}$, $y = ${y1}$. Choose the equation form and find $y$ when $x = ${x2}$.`,
        zh: `已知 $y$ 隨 $x^2$ 正變。當 $x = ${x1}$ 時，$y = ${y1}$。配對變分方程及當 $x = ${x2}$ 時 $y$ 的值。`,
      },
      dragDrop: {
        instruction: {
          en: 'Place the variation equation and the value of $y$ into the slots.',
          zh: '把變分方程及 $y$ 的值放入方格內。',
        },
        layout: 'labeled_rows',
        slots: [
          { id: 'slot-eq', label: { en: 'Variation Equation', zh: '變分方程' }, acceptedTileIds: ['t-eq'] },
          { id: 'slot-val', label: { en: `Value of y (when x = ${x2})`, zh: `當 x = ${x2} 時 y 的值` }, acceptedTileIds: ['t-val'] },
        ],
        tiles,
      },
      answerType: 'numeric',
      canonicalAnswer: `${y2}`,
      canonicalLatex: `y = kx^2,\\; y = ${y2}`,
      requiredForm: 'simplified_numeric',
      defaultMistakeCode: 'VAR-02',
      conceptualNudge: {
        en: '"Varies directly as $x^2$" means $y = k x^2$ (remember the square!).',
        zh: '「隨 $x^2$ 正變」即 $y = kx^2$，切勿遺漏平方！',
      },
      checkpointPrompt: {
        en: `Substitute $x = ${x1}, y = ${y1}$ into $y = kx^2$ to find $k = ${k}$, then plug in $x = ${x2}$.`,
        zh: `代入 $x = ${x1}, y = ${y1}$ 到 $y = kx^2$ 求得 $k = ${k}$，再代入 $x = ${x2}$。`,
      },
      workedSteps: [
        { en: `Let $y = kx^2$, where $k \\neq 0$.`, zh: `設 $y = kx^2$（$k \\neq 0$）。` },
        {
          en: `Sub $x = ${x1}, y = ${y1}$: $${y1} = k(${x1})^2 \\implies k = ${k}$.`,
          zh: `代入 $x = ${x1}, y = ${y1}$：$${y1} = k(${x1})^2 \\implies k = ${k}$。`,
        },
        {
          en: `When $x = ${x2}$, $y = ${k}(${x2})^2 = ${y2}$.`,
          zh: `當 $x = ${x2}$ 時，$y = ${k}(${x2})^2 = ${y2}$。`,
        },
      ],
    };
  }

  // Tiers 3–5: Partial variation (T4–5) or Inverse variation (T3)
  if (tier === 3) {
    const k = pick([24, 36, 48, 60], rng);
    const x1 = pick([2, 3, 4], rng);
    const x2 = pick([6, 8, 12].filter((v) => k % v === 0 && v !== x1), rng);
    const y1 = k / x1;
    const y2 = k / x2;
    const directTrap = Math.round((y1 * x2) / x1);

    const req: DragDropTile[] = [
      { id: 't-eq', latex: 'y = \\frac{k}{x}' },
      { id: 't-val', latex: `${y2}` },
    ];
    const distractors: DragDropTile[] = [
      { id: 'd-var01-eq', latex: 'y = kx', mistakeCode: 'VAR-01' },
      { id: 'd-var02-eq', latex: 'y = \\frac{k}{x^2}', mistakeCode: 'VAR-02' },
      { id: 'd-var01-val', latex: `${directTrap === y2 ? y2 + 6 : directTrap}`, mistakeCode: 'VAR-01' },
      { id: 'd-extra', latex: `${k}`, mistakeCode: 'VAR-01' },
    ];
    const tiles = ensureUniqueTiles(req, distractors, rng, 6);

    return {
      id: `dd-var-inv-${Date.now()}-${Math.floor(rng() * 1e6)}`,
      templateId: 'dd_variation_inverse',
      seedKey: `dd_var_inv_${k}_${x1}_${x2}`,
      nodeId: 'variations',
      tier,
      format: 'drag_drop',
      topicTag: { en: 'Inverse Variation (Tile Builder)', zh: '反變（拼題）' },
      prompt: {
        en: `It is given that $y$ varies inversely as $x$. When $x = ${x1}$, $y = ${y1}$. Match the equation form and find $y$ when $x = ${x2}$.`,
        zh: `已知 $y$ 隨 $x$ 反變。當 $x = ${x1}$ 時，$y = ${y1}$。配對變分方程及當 $x = ${x2}$ 時 $y$ 的值。`,
      },
      dragDrop: {
        instruction: {
          en: 'Place the inverse variation equation and the value of $y$ into the slots.',
          zh: '把反變方程及 $y$ 的值放入方格內。',
        },
        layout: 'labeled_rows',
        slots: [
          { id: 'slot-eq', label: { en: 'Variation Equation', zh: '變分方程' }, acceptedTileIds: ['t-eq'] },
          { id: 'slot-val', label: { en: `Value of y (when x = ${x2})`, zh: `當 x = ${x2} 時 y 的值` }, acceptedTileIds: ['t-val'] },
        ],
        tiles,
      },
      answerType: 'numeric',
      canonicalAnswer: `${y2}`,
      canonicalLatex: `y = \\frac{k}{x},\\; y = ${y2}`,
      requiredForm: 'simplified_numeric',
      defaultMistakeCode: 'VAR-01',
      conceptualNudge: {
        en: 'For inverse variation, the product $xy = k$ stays constant.',
        zh: '在反變關係中，$xy = k$ 是一個常數。',
      },
      checkpointPrompt: {
        en: `Here $k = ${x1} \\times ${y1} = ${k}$. Divide $k$ by $${x2}$.`,
        zh: `此題 $k = ${x1} \\times ${y1} = ${k}$，再用 $k$ 除以 $${x2}$。`,
      },
      workedSteps: [
        { en: `Let $y = \\dfrac{k}{x}$. Then $k = (${x1})(${y1}) = ${k}$.`, zh: `設 $y = \\dfrac{k}{x}$，則 $k = (${x1})(${y1}) = ${k}$。` },
        { en: `When $x = ${x2}$, $y = \\dfrac{${k}}{${x2}} = ${y2}$.`, zh: `當 $x = ${x2}$ 時，$y = \\dfrac{${k}}{${x2}} = ${y2}$。` },
      ],
    };
  }

  // Tiers 4–5: Partial variation y = k1 + k2 x
  const k1 = pick([3, 4, 5, 6, 8], rng);
  const k2 = pick([2, 3, 4], rng);
  const x1 = 1;
  const x2 = pick([3, 4], rng);
  const y1 = k1 + k2 * x1;
  const y2 = k1 + k2 * x2;
  const x3 = x2 + 2;
  const y3 = k1 + k2 * x3;

  const req: DragDropTile[] = [
    { id: 't-eq', latex: 'y = k_1 + k_2 x' },
    { id: 't-val', latex: `${y3}` },
  ];
  const distractors: DragDropTile[] = [
    { id: 'd-var03-eq', latex: 'y = kx', mistakeCode: 'VAR-03' },
    { id: 'd-var03-eq2', latex: 'y = k_1 x + k_2 x^2', mistakeCode: 'VAR-03' },
    { id: 'd-var03-val', latex: `${k2 * x3}`, mistakeCode: 'VAR-03' },
    { id: 'd-var01-val', latex: `${y3 + k1}`, mistakeCode: 'VAR-04' },
  ];
  const tiles = ensureUniqueTiles(req, distractors, rng, 6);

  return {
    id: `dd-var-part-${Date.now()}-${Math.floor(rng() * 1e6)}`,
    templateId: 'dd_variation_partial',
    seedKey: `dd_var_part_${k1}_${k2}_${x2}`,
    nodeId: 'variations',
    tier,
    format: 'drag_drop',
    topicTag: { en: 'Partial Variation (Tile Builder)', zh: '部分變（拼題）' },
    prompt: {
      en: `$y$ is partly constant and partly varies directly as $x$. When $x = ${x1}$, $y = ${y1}$; when $x = ${x2}$, $y = ${y2}$. Match the equation form and find $y$ when $x = ${x3}$.`,
      zh: `$y$ 一部分為常數，另一部分隨 $x$ 正變。當 $x = ${x1}$ 時，$y = ${y1}$；當 $x = ${x2}$ 時，$y = ${y2}$。配對變分方程及當 $x = ${x3}$ 時 $y$ 的值。`,
    },
    dragDrop: {
      instruction: {
        en: 'Place the partial variation model and the calculated value of $y$.',
        zh: '放入部分變方程模型及求得的 $y$ 值。',
      },
      layout: 'labeled_rows',
      slots: [
        { id: 'slot-eq', label: { en: 'Partial Variation Model', zh: '部分變方程' }, acceptedTileIds: ['t-eq'] },
        { id: 'slot-val', label: { en: `Value of y (when x = ${x3})`, zh: `當 x = ${x3} 時 y 的值` }, acceptedTileIds: ['t-val'] },
      ],
      tiles,
    },
    answerType: 'numeric',
    canonicalAnswer: `${y3}`,
    canonicalLatex: `y = k_1 + k_2 x,\\; y = ${y3}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'VAR-03',
    conceptualNudge: {
      en: '"Partly constant and partly varies as $x$" requires TWO constants: $y = k_1 + k_2 x$.',
      zh: '「一部分為常數，另一部分隨 $x$ 正變」需要兩個常數：$y = k_1 + k_2 x$。',
    },
    checkpointPrompt: {
      en: `Subtract the two equations to find $k_2 = \\dfrac{${y2} - ${y1}}{${x2} - ${x1}} = ${k2}$, then find $k_1 = ${k1}$.`,
      zh: `兩式相減得 $k_2 = \\dfrac{${y2} - ${y1}}{${x2} - ${x1}} = ${k2}$，再代入求 $k_1 = ${k1}$。`,
    },
    workedSteps: [
      { en: `Let $y = k_1 + k_2 x$.`, zh: `設 $y = k_1 + k_2 x$。` },
      {
        en: `Solving $k_1 + ${x1}k_2 = ${y1}$ and $k_1 + ${x2}k_2 = ${y2}$ gives $k_2 = ${k2}, k_1 = ${k1}$.`,
        zh: `聯立解 $k_1 + ${x1}k_2 = ${y1}$ 及 $k_1 + ${x2}k_2 = ${y2}$，得 $k_2 = ${k2},\\; k_1 = ${k1}$。`,
      },
      {
        en: `When $x = ${x3}$, $y = ${k1} + ${k2}(${x3}) = ${y3}$.`,
        zh: `當 $x = ${x3}$ 時，$y = ${k1} + ${k2}(${x3}) = ${y3}$。`,
      },
    ],
  };
}

// ── 7. Coordinate Geometry ────────────────────────────────────────────────────
function genCoordGeoDragDrop(tier: Tier, rng: Rng): QuestionSpec {
  // Choose integer slope m in {-3, -2, 2, 3} and integer y-intercept c in {-5,-4,-3,-2,2,3,4,5} distinct from m, -m
  const m = pick([-3, -2, 2, 3], rng);
  const c = pick([-5, -4, -3, -2, 2, 3, 4, 5].filter((v) => v !== m && v !== -m), rng);
  const B = pick([1, 2], rng);
  const A = -m * B;
  const C = -c * B;

  const eqLatex = `${formatPoly([A], 'x')} ${B > 0 ? '+' : '-'} ${Math.abs(B) === 1 ? '' : Math.abs(B)}y ${C >= 0 ? '+' : '-'} ${Math.abs(C)} = 0`;
  const perpLatex = formatFractionLatex(-1, m);
  const wrongPerpLatex = formatFractionLatex(1, m);

  const req: DragDropTile[] =
    tier >= 3
      ? [
          { id: 't-m', latex: `${m}` },
          { id: 't-c', latex: `${c}` },
          { id: 't-perp', latex: perpLatex },
        ]
      : [
          { id: 't-m', latex: `${m}` },
          { id: 't-c', latex: `${c}` },
        ];

  const distractors: DragDropTile[] = [
    { id: 'd-coo01', latex: `${-m}`, mistakeCode: 'COO-01' },
    { id: 'd-coo03', latex: `${-c}`, mistakeCode: 'COO-03' },
    { id: 'd-coo02', latex: wrongPerpLatex, mistakeCode: 'COO-02' },
    { id: 'd-coo03-x', latex: formatFractionLatex(-C, A), mistakeCode: 'COO-03' },
  ];

  const tiles = ensureUniqueTiles(req, distractors, rng, tier >= 3 ? 7 : 6);
  const slots: DragDropSlot[] =
    tier >= 3
      ? [
          { id: 'slot-m', label: { en: 'Slope m', zh: '斜率 m' }, acceptedTileIds: ['t-m'] },
          { id: 'slot-c', label: { en: 'y-intercept', zh: 'y 截距' }, acceptedTileIds: ['t-c'] },
          { id: 'slot-perp', label: { en: 'Perpendicular Slope', zh: '垂直線斜率' }, acceptedTileIds: ['t-perp'] },
        ]
      : [
          { id: 'slot-m', label: { en: 'Slope m', zh: '斜率 m' }, acceptedTileIds: ['t-m'] },
          { id: 'slot-c', label: { en: 'y-intercept', zh: 'y 截距' }, acceptedTileIds: ['t-c'] },
        ];

  return {
    id: `dd-coo-line-${Date.now()}-${Math.floor(rng() * 1e6)}`,
    templateId: 'dd_straight_line_properties',
    seedKey: `dd_coo_${A}_${B}_${C}_${tier >= 3 ? 3 : 2}`,
    nodeId: 'coordinate_geometry',
    tier,
    format: 'drag_drop',
    topicTag: { en: 'Straight Line Properties (Tile Builder)', zh: '直線方程性質（拼題）' },
    prompt: {
      en: `The straight line $L: ${eqLatex}$ is shown below. Match its exact geometric properties.`,
      zh: `下圖顯示直線 $L: ${eqLatex}$。配對該直線的各項幾何性質。`,
    },
    diagram: {
      kind: 'straight_line',
      lines: [{ A, B, C, label: 'L', color: '#0F766E' }],
      equationBadgeLatex: eqLatex,
      hideNumericTicks: true,
    },
    dragDrop: {
      instruction: {
        en: 'Tap or drag the correct value into each line property slot.',
        zh: '點按或拖放正確數值至各項直線性質格內。',
      },
      layout: 'labeled_rows',
      slots,
      tiles,
    },
    answerType: 'numeric',
    canonicalAnswer: `${m}`,
    canonicalLatex: tier >= 3 ? `m = ${m},\\; c = ${c},\\; m_{\\perp} = ${perpLatex}` : `m = ${m},\\; c = ${c}`,
    requiredForm: 'simplified_numeric',
    defaultMistakeCode: 'COO-01',
    conceptualNudge: {
      en: 'For $Ax + By + C = 0$, slope $m = -\\dfrac{A}{B}$, $y$-intercept $= -\\dfrac{C}{B}$, and $m_1 m_2 = -1$ for perpendicular lines.',
      zh: '對於 $Ax + By + C = 0$，斜率 $m = -\\dfrac{A}{B}$，$y$ 截距 $= -\\dfrac{C}{B}$，垂直線滿足 $m_1 m_2 = -1$。',
    },
    checkpointPrompt: {
      en: `Rewrite into $y = mx + c$: $y = ${m}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}$. Remember the negative reciprocal for $\\perp$!`,
      zh: `改寫成 $y = mx + c$：$y = ${m}x ${c >= 0 ? '+' : '-'} ${Math.abs(c)}$，垂直線斜率別忘記取負倒數！`,
    },
    workedSteps: [
      {
        en: `Slope $m = -\\dfrac{${A}}{${B}} = ${m}$, $y$-intercept $= -\\dfrac{${C}}{${B}} = ${c}$.`,
        zh: `斜率 $m = -\\dfrac{${A}}{${B}} = ${m}$，$y$ 截距 $= -\\dfrac{${C}}{${B}} = ${c}$。`,
      },
      ...(tier >= 3
        ? [
            {
              en: `Perpendicular slope $m_{\\perp} = -\\dfrac{1}{${m}} = ${perpLatex}$.`,
              zh: `垂直線斜率 $m_{\\perp} = -\\dfrac{1}{${m}} = ${perpLatex}$。`,
            },
          ]
        : []),
    ],
  };
}

// ── 8. Linear Inequalities ────────────────────────────────────────────────────
function genInequalitiesDragDrop(tier: Tier, rng: Rng): QuestionSpec {
  // Always tests negative-division sign flip (INQ-01) cleanly via inline tile slots: x [Sign] [Bound]
  const a = pick([2, 3, 4, 5], rng);
  const bound = pick([-5, -4, -3, -2, -1, 1, 2, 3, 4, 5], rng);
  const shift = randInt(2, 9, rng);
  // Original inequality: -a x + shift [origOp] rhs, where (rhs - shift) / (-a) = bound
  const rhs = shift - a * bound;

  const ops = [
    { orig: '<', flipped: '>', inclusive: false, dir: 'right' as const },
    { orig: '\\le', flipped: '\\ge', inclusive: true, dir: 'right' as const },
    { orig: '>', flipped: '<', inclusive: false, dir: 'left' as const },
    { orig: '\\ge', flipped: '\\le', inclusive: true, dir: 'left' as const },
  ];
  const chosen = pick(ops, rng);

  const ineqLatex =
    tier >= 4
      ? `${shift} - ${a}x ${chosen.orig} ${rhs}`
      : `-${a}x + ${shift} ${chosen.orig} ${rhs}`;

  const req: DragDropTile[] = [
    { id: 't-sign', latex: chosen.flipped },
    { id: 't-bound', latex: `${bound}` },
  ];

  const wrongStrictSign =
    chosen.flipped === '>'
      ? '\\ge'
      : chosen.flipped === '\\ge'
        ? '>'
        : chosen.flipped === '<'
          ? '\\le'
          : '<';

  const distractors: DragDropTile[] = [
    { id: 'd-inq01-sign', latex: chosen.orig, mistakeCode: 'INQ-01' },
    { id: 'd-inq03-sign', latex: wrongStrictSign, mistakeCode: 'INQ-03' },
    { id: 'd-inq02-neg', latex: `${-bound}`, mistakeCode: 'INQ-02' },
    { id: 'd-inq02-off', latex: `${bound + 2}`, mistakeCode: 'INQ-02' },
  ];

  const tiles = ensureUniqueTiles(req, distractors, rng, 6);

  return {
    id: `dd-inq-neg-${Date.now()}-${Math.floor(rng() * 1e6)}`,
    templateId: 'dd_inequality_negative_flip',
    seedKey: `dd_inq_${a}_${bound}_${shift}_${chosen.orig}`,
    nodeId: 'inequalities',
    tier,
    format: 'drag_drop',
    topicTag: { en: 'Linear Inequalities (Tile Builder)', zh: '一元一次不等式（拼題）' },
    prompt: {
      en: `Solve the inequality $${ineqLatex}$.`,
      zh: `解不等式 $${ineqLatex}$。`,
    },
    dragDrop: {
      instruction: {
        en: 'Build the solution $x\\; [\\text{sign}]\\; [\\text{value}]$ — watch the inequality sign when dividing by a negative!',
        zh: '拼出解 $x\\; [\\text{符號}]\\; [\\text{數值}]$——同除以負數時切記反轉不等號！',
      },
      layout: 'inline',
      slots: [
        { id: 'slot-sign', prefixLatex: 'x', label: { en: 'Sign', zh: '不等號' }, acceptedTileIds: ['t-sign'] },
        { id: 'slot-bound', label: { en: 'Bound', zh: '邊界值' }, acceptedTileIds: ['t-bound'] },
      ],
      tiles,
    },
    answerType: 'numeric',
    canonicalAnswer: `${bound}`,
    canonicalLatex: `x ${chosen.flipped} ${bound}`,
    requiredForm: 'none',
    defaultMistakeCode: 'INQ-01',
    conceptualNudge: {
      en: 'Isolate the $x$-term first, and ALWAYS reverse the inequality sign when dividing or multiplying by a negative number.',
      zh: '先將含 $x$ 的項移至一邊；兩邊同乘或同除以負數時，必須反轉不等號方向。',
    },
    checkpointPrompt: {
      en: `After subtracting $${shift}$, we have $-${a}x ${chosen.orig} ${rhs - shift}$. Dividing by $-${a}$ flips $${chosen.orig}$ to $${chosen.flipped}$.`,
      zh: `兩邊減 $${shift}$ 得 $-${a}x ${chosen.orig} ${rhs - shift}$，再同除以 $-${a}$ 時，不等號 $${chosen.orig}$ 應反轉為 $${chosen.flipped}$。`,
    },
    workedSteps: [
      {
        en: `Subtract $${shift}$ from both sides: $-${a}x ${chosen.orig} ${rhs - shift}$.`,
        zh: `兩邊減 $${shift}$：$-${a}x ${chosen.orig} ${rhs - shift}$。`,
      },
      {
        en: `Divide both sides by $-${a}$ and REVERSE the sign: $x ${chosen.flipped} ${bound}$.`,
        zh: `兩邊同除以 $-${a}$ 並反轉不等號：$x ${chosen.flipped} ${bound}$。`,
      },
    ],
  };
}

/**
 * Generates a mobile-friendly Drag-and-Drop / Tap-to-Slot mathematical tile question
 * for any of the 8 HKDSE Foundation Skill Nodes across Tiers 1–5.
 */
export function generateDragDropQuestion(
  nodeId: SkillNodeId,
  tier: Tier,
  rng: Rng = Math.random
): QuestionSpec {
  switch (nodeId) {
    case 'indices_subject':
      return genIndicesSubjectDragDrop(tier, rng);
    case 'factorization_percent':
      return genFactorizationDragDrop(tier, rng);
    case 'quadratic_equations':
      return genQuadraticDragDrop(tier, rng);
    case 'functions_graphs':
      return genFunctionsDragDrop(tier, rng);
    case 'polynomials':
      return genPolynomialsDragDrop(tier, rng);
    case 'variations':
      return genVariationsDragDrop(tier, rng);
    case 'coordinate_geometry':
      return genCoordGeoDragDrop(tier, rng);
    case 'inequalities':
      return genInequalitiesDragDrop(tier, rng);
  }
}
