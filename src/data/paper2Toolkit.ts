import type { BilingualText, SkillNodeId } from '../types';

export interface FormulaCard {
  id: string;
  title: BilingualText;
  latex: string;
  watchOut: BilingualText;
}

export interface Paper2Shortcut {
  id: string;
  title: BilingualText;
  tip: BilingualText;
  exampleLatex?: string;
}

export interface CasioFx50Tip {
  id: string;
  title: BilingualText;
  /** Physical keycaps on Casio fx-50FH II */
  keys: string[];
  tip: BilingualText;
  exampleLatex?: string;
}

export interface BilingualGlossaryTerm {
  id: string;
  en: string;
  zh: string;
  hint: BilingualText;
  /** Case-insensitive keywords used to highlight terms appearing in the active question */
  matchTerms: string[];
}

export interface NodePaper2Toolkit {
  nodeId: SkillNodeId;
  formulas: FormulaCard[];
  shortcuts: Paper2Shortcut[];
  casioTips: CasioFx50Tip[];
  glossary: BilingualGlossaryTerm[];
}

export const PAPER2_TOOLKIT: Record<SkillNodeId, NodePaper2Toolkit> = {
  indices_subject: {
    nodeId: 'indices_subject',
    formulas: [
      {
        id: 'ind-f1',
        title: { en: 'Product & Quotient Laws', zh: '同底數冪乘除定律' },
        latex: 'a^m \\cdot a^n = a^{m+n}, \\quad \\frac{a^m}{a^n} = a^{m-n}',
        watchOut: {
          en: 'Multiply → **add** indices; divide → **subtract** indices. Bases must be identical first!',
          zh: '同底相乘把指數**相加**，相除把指數**相減**；不同底數必須先統一底數。',
        },
      },
      {
        id: 'ind-f2',
        title: { en: 'Power of a Power & Product', zh: '冪的乘方與積的乘方' },
        latex: '(a^m)^n = a^{mn}, \\quad (ab)^n = a^n b^n',
        watchOut: {
          en: 'Raise the **numerical coefficient** to the power too, e.g. $(3x^2)^2 = 9x^4$, not $3x^4$.',
          zh: '括號內的**數字係數**亦要一同乘方，例如 $(3x^2)^2 = 9x^4$，切勿漏算 $3^2$。',
        },
      },
      {
        id: 'ind-f3',
        title: { en: 'Zero & Negative Indices', zh: '零指數與負指數' },
        latex: 'a^0 = 1 \\;(a \\neq 0), \\quad a^{-n} = \\frac{1}{a^n}',
        watchOut: {
          en: 'A negative index flips position across the fraction bar—it does **not** make the value negative.',
          zh: '負指數代表倒數（分子與分母對調），**並不會**把數值變成負數。',
        },
      },
      {
        id: 'ind-f4',
        title: { en: 'Change of Subject Steps', zh: '主項變換三步曲' },
        latex: '\\text{Clear fraction} \\rightarrow \\text{Group target} \\rightarrow \\text{Factor \\& divide}',
        watchOut: {
          en: 'If the target variable appears twice, collect all its terms on one side and **factor it out**.',
          zh: '若目標主項出現超過一次，必須把所有含該未知數的項移至同側並**提取公因式**。',
        },
      },
    ],
    shortcuts: [
      {
        id: 'ind-s1',
        title: { en: 'Paper 2 Number Substitution Check', zh: '卷二「代數試值」秒檢法' },
        tip: {
          en: 'Unsure which simplified index expression or subject formula is right? Substitute small primes like $a = 2, b = 3$ into the question and test choices A–D.',
          zh: '對化簡或主項變換沒把握？可代入簡單質數（如 $a = 2, b = 3$）核對原式與 A–D 選項數值是否一致。',
        },
        exampleLatex: 'x = 2, y = 3 \\Rightarrow \\text{compare LHS vs A–D}',
      },
      {
        id: 'ind-s2',
        title: { en: 'Eliminate Coefficient & Sign Traps First', zh: '先以數字係數秒刪錯誤選項' },
        tip: {
          en: 'Check the numerical coefficient first (e.g. $2^3 = 8$, not $6$)—this alone usually eliminates 2 choices immediately.',
          zh: '先核對常數係數（如 $2^3 = 8$ 而非 $6$）及正指數位置，往往一秒即可排除兩個錯誤選項。',
        },
      },
    ],
    casioTips: [
      {
        id: 'ind-c1',
        title: { en: 'Store Test Values in X & Y (No Re-typing!)', zh: '用記憶體 X、Y 秒驗指數與主項變換' },
        keys: ['2.3', 'SHIFT', 'RCL', 'X', '3.7', 'SHIFT', 'RCL', 'Y'],
        tip: {
          en: 'Store non-integer test values (`2.3 → X`, `3.7 → Y`) using `SHIFT RCL )` (`X`) and `SHIFT RCL ,` (`Y`). Key the question expression with `ALPHA X` / `ALPHA Y` and compare the decimal with options A–D!',
          zh: '按 `2.3 SHIFT RCL )` 存入 `X`、`3.7 SHIFT RCL ,` 存入 `Y`，再以 `ALPHA X`、`ALPHA Y` 計算原式與 A–D 選項，小數完全一致即為正解！',
        },
        exampleLatex: 'X = 2.3,\\; Y = 3.7 \\Rightarrow \\text{exact decimal match}',
      },
      {
        id: 'ind-c2',
        title: { en: 'Bracket Negative Indices on fx-50FH II', zh: '負次方務必按 (-) 鍵及括號' },
        keys: ['^', '(', '(-)', '3', ')'],
        tip: {
          en: 'Always use the `(-)` key (not subtraction `−`) for negative powers, and press `a b/c` to inspect exact fractional coefficients.',
          zh: '輸入負指數時緊記按 `(-)` 鍵並加括號；按 `a b/c` 可直接把小數化回最簡分數！',
        },
      },
    ],
    glossary: [
      {
        id: 'ind-g1',
        en: 'positive indices',
        zh: '正指數',
        hint: {
          en: 'Final answer must contain no negative exponents (rewrite $x^{-n}$ as $\\frac{1}{x^n}$).',
          zh: '最終答案不可保留負指數，須將 $x^{-n}$ 改寫為 $\\frac{1}{x^n}$。',
        },
        matchTerms: ['positive indices', 'positive index', '正指數'],
      },
      {
        id: 'ind-g2',
        en: 'subject of the formula',
        zh: '公式的主項',
        hint: {
          en: 'Isolate the requested variable alone on the left side with coefficient $1$ and absent from the right side.',
          zh: '將指定字母單獨置於等號左邊（係數為 $1$），而右邊不可再出現該字母。',
        },
        matchTerms: ['subject', '主項'],
      },
      {
        id: 'ind-g3',
        en: 'simplify',
        zh: '化簡',
        hint: {
          en: 'Combine like bases and cancel common factors until no further reduction is possible.',
          zh: '合併同底數冪並約去公因數，直至不能再約簡。',
        },
        matchTerms: ['simplify', '化簡'],
      },
      {
        id: 'ind-g4',
        en: 'base & index',
        zh: '底數與指數',
        hint: {
          en: 'In $a^n$, $a$ is the base and $n$ is the index (exponent).',
          zh: '在 $a^n$ 中，$a$ 為底數，$n$ 為指數。',
        },
        matchTerms: ['index', 'indices', 'base', '指數', '底數'],
      },
    ],
  },

  factorization_percent: {
    nodeId: 'factorization_percent',
    formulas: [
      {
        id: 'fac-f1',
        title: { en: 'Three Core Algebraic Identities', zh: '三大因式分解恆等式' },
        latex: 'a^2 - b^2 = (a-b)(a+b), \\quad a^2 \\pm 2ab + b^2 = (a \\pm b)^2',
        watchOut: {
          en: 'Always pull out the **highest common factor (HCF)** first before applying identities or cross-method.',
          zh: '因式分解第一步永遠先**提取公因式**，再考慮恆等式、併項法或十字相乘法。',
        },
      },
      {
        id: 'fac-f2',
        title: { en: 'Marked Price, Discount & Profit %', zh: '標價、折扣與盈利百分率' },
        latex: 'S = M(1 - d\\%), \\quad S = C(1 + p\\%)',
        watchOut: {
          en: 'Discount % uses **Marked Price ($M$)** as base; Profit/Loss % ALWAYS uses **Cost Price ($C$)** as base!',
          zh: '折扣以「**標價**」為基數；盈利／虧蝕百分率永遠以「**成本**」為基數！',
        },
      },
      {
        id: 'fac-f3',
        title: { en: 'Multi-Period Compound Interest', zh: '多期複利息公式' },
        latex: 'A = P\\left(1 + \\frac{r\\%}{k}\\right)^{nk}, \\quad I = A - P',
        watchOut: {
          en: 'Half-yearly: $k=2$; quarterly: $k=4$; monthly: $k=12$. Check whether the question asks for **Amount ($A$)** or **Interest ($I = A - P$)**!',
          zh: '每半年 $k=2$、每季 $k=4$、每月 $k=12$。看清題目問「**本利和 $A$**」還是「**利息 $I = A - P$**」！',
        },
      },
    ],
    shortcuts: [
      {
        id: 'fac-s1',
        title: { en: 'Let Cost = 100 Trick', zh: '百分法「設原值 = 100」快算法' },
        tip: {
          en: 'For markup/discount chains, successive % changes, or cost-vs-selling comparisons, set the base value to $100$ to avoid messy algebra.',
          zh: '遇到標價折扣鏈、連續百分變化或成本售價比較題，直接設基數為 $100$，可極速口算結果。',
        },
        exampleLatex: 'C = 100 \\rightarrow M = 100(1+m\\%) \\rightarrow S = M(1-d\\%)',
      },
      {
        id: 'fac-s2',
        title: { en: 'Equal Selling Price Trap Alert', zh: '同售價一賺一蝕必為「虧蝕」' },
        tip: {
          en: 'When two items sell for the **same selling price** with $+p\\%$ gain on one and $-p\\%$ loss on the other, the net result is ALWAYS a **loss**—immediately cross out "no gain no loss" and any "gain" choice!',
          zh: '兩件貨品以**相同售價**售出且一賺 $p\\%$、一蝕 $p\\%$，整體結果**必定虧蝕**——立即刪去「無盈虧」及「盈利」選項！',
        },
      },
    ],
    casioTips: [
      {
        id: 'fac-c1',
        title: { en: 'One-Line Compound Interest Keying', zh: '複利息一行過按機防錯法' },
        keys: ['P', '×', '(', '1', '+', 'r', '÷', '100', '÷', 'k', ')', '^', '(', 'n', '×', 'k', ')', '−', 'P'],
        tip: {
          en: 'Key the entire interest formula in ONE line so you never round intermediate decimals. Remember to subtract `P` at the end when the question asks for **interest**!',
          zh: '把整條複利息算式一次過輸入，避免中途四捨五入造成元位誤差；若問「利息」記得最後減 `P`！',
        },
      },
      {
        id: 'fac-c2',
        title: { en: 'Factorization Verification via STO X & Y', zh: '因式分解代值秒核對（避開 0 和 1）' },
        keys: ['2.3', 'SHIFT', 'RCL', 'X', '3.7', 'SHIFT', 'RCL', 'Y'],
        tip: {
          en: 'Store `2.3 → X` and `3.7 → Y` (avoid `0` or `1` where wrong factors can collide!). Evaluate the question expression, then evaluate options A–D—only the true factorization matches!',
          zh: '存入 `2.3 → X`、`3.7 → Y`（切勿代 `0` 或 `1`），先計原式數值再核對選項，並剔除未完全分解的選項！',
        },
      },
    ],
    glossary: [
      {
        id: 'fac-g1',
        en: 'cost price',
        zh: '成本',
        hint: {
          en: 'Original purchase price ($C$), always the $100\\%$ base for profit/loss percentage.',
          zh: '購入價（$C$），永遠是計算盈利或虧蝕百分率的基數。',
        },
        matchTerms: ['cost price', 'cost', '成本'],
      },
      {
        id: 'fac-g2',
        en: 'marked price',
        zh: '標價',
        hint: {
          en: 'Tag price before discount ($M$); selling price $= M(1 - \\text{discount}\\%)$.',
          zh: '折扣前標示的價錢（$M$）；售價 $= M(1 - \\text{折扣}\\%)$。',
        },
        matchTerms: ['marked price', 'marked', '標價'],
      },
      {
        id: 'fac-g3',
        en: 'selling price',
        zh: '售價',
        hint: {
          en: 'Final transaction price ($S$) paid by the buyer.',
          zh: '買家最終實際支付的成交價（$S$）。',
        },
        matchTerms: ['selling price', 'sells', 'sold', '售價', '售出'],
      },
      {
        id: 'fac-g4',
        en: 'compounded half-yearly / quarterly / monthly',
        zh: '每半年／每季／每月計算複利息一次',
        hint: {
          en: 'Divide annual rate by $k$ ($2, 4, 12$) and multiply years by $k$.',
          zh: '年利率除以每年期數 $k$（$2, 4, 12$），總年期乘以 $k$。',
        },
        matchTerms: ['compounded', 'half-yearly', 'quarterly', 'monthly', 'compound', '複利息', '每半年', '每季', '每月'],
      },
      {
        id: 'fac-g5',
        en: 'percentage profit / change',
        zh: '盈利百分率／百分變化',
        hint: {
          en: 'Percentage change $= \\frac{\\text{New} - \\text{Original}}{\\text{Original}} \\times 100\\%$.',
          zh: '百分變化 $= \\frac{\\text{新值} - \\text{原值}}{\\text{原值}} \\times 100\\%$。',
        },
        matchTerms: ['percentage profit', 'percentage change', 'percentage', '盈利百分率', '百分變化', '百分率'],
      },
      {
        id: 'fac-g6',
        en: 'factorize completely',
        zh: '完全因式分解',
        hint: {
          en: 'Rewrite as a product of irreducible brackets—no remaining common factors or unfactored $a^2 - b^2$.',
          zh: '化為不可再分解的因式積，須先抽公因數並徹底分解平方差。',
        },
        matchTerms: ['factorize', 'factor', '因式分解'],
      },
    ],
  },

  quadratic_equations: {
    nodeId: 'quadratic_equations',
    formulas: [
      {
        id: 'qud-f1',
        title: { en: 'Standard Form & Zero-Product Property', zh: '標準式與因式積為零性質' },
        latex: 'ax^2 + bx + c = 0; \\quad (px - q)(rx - s) = 0 \\Rightarrow x = \\frac{q}{p} \\text{ or } \\frac{s}{r}',
        watchOut: {
          en: 'Move ALL terms to one side ($= 0$) before factorizing or reading $a, b, c$!',
          zh: '必須先把所有項移至同側令右邊等於 $0$，才可因式分解或代入二次公式。',
        },
      },
      {
        id: 'qud-f2',
        title: { en: 'Quadratic Formula', zh: '二次公式' },
        latex: 'x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}',
        watchOut: {
          en: 'Wrap negative $b$ in brackets: if $b = -5$, then $-b = +5$ and $b^2 = (-5)^2 = +25$.',
          zh: '若 $b$ 為負數務必加括號：例如 $b = -5$ 時，$-b = +5$ 且 $b^2 = (-5)^2 = 25$。',
        },
      },
      {
        id: 'qud-f3',
        title: { en: 'Discriminant & Nature of Roots', zh: '判別式與根的性質' },
        latex: '\\Delta = b^2 - 4ac: \\; \\Delta > 0 \\text{ (2 distinct)}, \\; \\Delta = 0 \\text{ (1 double)}, \\; \\Delta < 0 \\text{ (no real)}',
        watchOut: {
          en: '"Equal roots" / "double root" / "touches $x$-axis" all mean $\\Delta = 0$; "real roots" means $\\Delta \\ge 0$.',
          zh: '「二重根／等根／與 $x$ 軸相切」指 $\\Delta = 0$；「有實根」包括 $\\Delta > 0$ 及 $\\Delta = 0$（即 $\\Delta \\ge 0$）。',
        },
      },
    ],
    shortcuts: [
      {
        id: 'qud-s1',
        title: { en: 'Reverse-Substitute MC Roots', zh: '將選項根代回方程秒核對' },
        tip: {
          en: 'For any "Solve the equation" MC, substitute a candidate root directly into LHS and RHS—and check whether $x = 0$ is a root before dividing out common factors!',
          zh: '遇到解方程選擇題，可直接把選項代回左右兩邊驗證；特別先試代 $x = 0$，避免約去 $x$ 而遺漏根！',
        },
      },
      {
        id: 'qud-s2',
        title: { en: 'Beware the $(x-a)(x-b) = k$ Trap', zh: '提防 $(x-a)(x-b) = k$（$k \\neq 0$）陷阱' },
        tip: {
          en: 'Zero-product property ONLY works when RHS $= 0$. If RHS $\\neq 0$, expand, shift $k$ over, and re-factorize (or substitute options directly!).',
          zh: '只有等號右邊為 $0$ 才可拆括號！若右邊非零，必須展開移項再分解（或直接把選項代回原式最快）。',
        },
      },
    ],
    casioTips: [
      {
        id: 'qud-c1',
        title: { en: 'Built-In Formula 01: Instant Quadratic Roots', zh: '內置 Formula 01：一鍵解一元二次方程' },
        keys: ['FMLA', '01', 'EXE', 'a', 'EXE', 'b', 'EXE', 'c', 'EXE'],
        tip: {
          en: 'First rearrange to $ax^2 + bx + c = 0$. Call built-in `FMLA 01` and enter $a, b, c$ (use `(-)` for negatives!). Press `EXE` twice to read both roots; press `a b/c` to convert decimals to exact fractions. If it shows **Math ERROR**, $\\Delta < 0$ (no real roots)!',
          zh: '先整理成 $ax^2 + bx + c = 0$，按內置 `FMLA 01` 順序輸入 $a, b, c$（負數按 `(-)`）。按 `EXE` 讀兩個根，再按 `a b/c` 化為分數；出現 **Math ERROR** 即代表 $\\Delta < 0$（無實根）！',
        },
        exampleLatex: '\\text{FMLA } 01: ax^2 + bx + c = 0 \\rightarrow x_1, x_2',
      },
      {
        id: 'qud-c2',
        title: { en: 'Convert Decimal Roots to Exact Fractions', zh: '小數根一鍵還原最簡分數' },
        keys: ['a b/c', 'SHIFT', 'a b/c'],
        tip: {
          en: 'After `FMLA 01` outputs a repeating decimal like `0.666666667`, press `a b/c` to display `2/3` (or `SHIFT a b/c` for improper fractions like `5/3`).',
          zh: '若 `FMLA 01` 顯示循環小數（如 `0.666666667`），按 `a b/c` 可直接轉為 `2/3`，按 `SHIFT a b/c` 轉假分數！',
        },
      },
    ],
    glossary: [
      {
        id: 'qud-g1',
        en: 'roots / solve',
        zh: '根／解方程',
        hint: {
          en: 'Values of $x$ that satisfy the quadratic equation.',
          zh: '使一元二次方程成立的 $x$ 值。',
        },
        matchTerms: ['root', 'roots', 'solve', '根', '解'],
      },
      {
        id: 'qud-g2',
        en: 'equal roots / double root',
        zh: '重根／二重根',
        hint: {
          en: 'Occurs when discriminant $\\Delta = b^2 - 4ac = 0$.',
          zh: '當判別式 $\\Delta = b^2 - 4ac = 0$ 時出現兩個相等實根。',
        },
        matchTerms: ['equal roots', 'double root', 'repeated', '二重根', '重根', '等根'],
      },
      {
        id: 'qud-g3',
        en: 'discriminant',
        zh: '判別式',
        hint: {
          en: '$\\Delta = b^2 - 4ac$ determines how many real roots exist.',
          zh: '$\\Delta = b^2 - 4ac$，用以判斷實根的數目。',
        },
        matchTerms: ['discriminant', 'real roots', 'no real', 'distinct', '判別式', '實根'],
      },
      {
        id: 'qud-g4',
        en: 'significant figures',
        zh: '有效數字',
        hint: {
          en: 'Round final decimals from the first non-zero digit (e.g. 3 sig. fig.).',
          zh: '由第一個非零數字起數出指定位數並四捨五入（如三位有效數字）。',
        },
        matchTerms: ['significant figures', 'sig. fig', '有效數字'],
      },
    ],
  },

  functions_graphs: {
    nodeId: 'functions_graphs',
    formulas: [
      {
        id: 'fun-f1',
        title: { en: 'Vertex Form of a Parabola', zh: '拋物線頂點式' },
        latex: 'y = a(x - h)^2 + k \\Rightarrow \\text{Vertex } (h, k), \\; \\text{Axis: } x = h',
        watchOut: {
          en: 'Watch the inner sign! In $y = a(x + b)^2$, the bracket is zero at $x = -b$, so the vertex is $(-b, 0)$.',
          zh: '小心括號內的正負號！$y = a(x + b)^2$ 的頂點 $x$ 坐標是 $-b$（令 $x + b = 0$）。',
        },
      },
      {
        id: 'fun-f2',
        title: { en: 'Opening Direction & Intercepts', zh: '開口方向與截距' },
        latex: 'y = ax^2 + bx + c: \\; a > 0 \\;(\\cup), \\; a < 0 \\;(\\cap), \\; y\\text{-int} = c',
        watchOut: {
          en: 'For $y$-intercept, set $x = 0$. For $x$-intercepts, set $y = 0$. Never swap them!',
          zh: '求 $y$ 截距代 $x = 0$；求 $x$ 截距代 $y = 0$，切勿對調！',
        },
      },
      {
        id: 'fun-f3',
        title: { en: 'Symmetry Midpoint Formula', zh: '對稱軸中點公式' },
        latex: 'A(x_1, y_0),\\; B(x_2, y_0) \\Rightarrow \\text{Axis of symmetry: } x = \\frac{x_1 + x_2}{2}',
        watchOut: {
          en: 'Any two points on the parabola with the **same $y$-coordinate** (including $x$-intercepts) average to the axis of symmetry!',
          zh: '拋物線上任何兩點只要 **$y$ 坐標相同**（包括兩個 $x$ 截距），其 $x$ 坐標平均數即為對稱軸！',
        },
      },
    ],
    shortcuts: [
      {
        id: 'fun-s1',
        title: { en: '5-Second Graph Sign Elimination', zh: '5 秒圖像正負排除法' },
        tip: {
          en: 'First look at opening direction ($\\cup \\Rightarrow a>0$, $\\cap \\Rightarrow a<0$) and immediately cross out 2 wrong choices. Then check the $y$-intercept ($c$) or vertex side ($-b$) for the remaining 2!',
          zh: '先看開口方向（向上 $a>0$、向下 $a<0$）即時刪去兩項，再看 $y$ 截距（原點上方／下方）或頂點左右位置定勝負！',
        },
      },
      {
        id: 'fun-s2',
        title: { en: 'I, II, III Statement Trap Buster', zh: 'I、II、III 判斷題破解招式' },
        tip: {
          en: 'In $y = (r_1 - x)(x + r_2) + c$, NEVER read $r_1, -r_2$ as $x$-intercepts when $c \\neq 0$! Test Statement I (opening) and plug $x = 0$ for the true $y$-intercept first, then cross out options.',
          zh: '遇到 $y = (r_1 - x)(x + r_2) + c$，尾項 $+c$ 會令括號零點**不再是 $x$ 截距**！先驗開口與 $x=0$ 的真正 $y$ 截距，再配合排除法鎖定答案。',
        },
      },
    ],
    casioTips: [
      {
        id: 'fun-c1',
        title: { en: 'Eliminate the −3² = −9 Trap with Memory X', zh: '用記憶體 X 徹底根治 −3² = −9 陷阱' },
        keys: ['(-)', '3', 'SHIFT', 'RCL', 'X', 'ALPHA', 'X', 'x²'],
        tip: {
          en: 'On Casio fx-50FH II, keying `-3²` gives `-9`, BUT storing `-3 → X` and keying `X²` ALWAYS squares `-3` cleanly to `+9`! Use `▲` (Replay) to evaluate $f(a)$ and $f(-a)$ in seconds.',
          zh: '直接按 `-3²` 會得出 `-9`；但若先按 `(-) 3 SHIFT RCL )` 存入 `X`，再打 `X²` 便自動計算 `(-3)² = +9`，再用方向鍵 `▲` 重覆代入即可！',
        },
      },
      {
        id: 'fun-c2',
        title: { en: 'Find x-Intercepts & Triangle Base via FMLA 01', zh: '用 FMLA 01 秒求 x 截距與三角形底長' },
        keys: ['FMLA', '01', 'EXE', 'a', 'EXE', 'b', 'EXE', 'c', 'EXE'],
        tip: {
          en: 'For quadratic graph area ($\\triangle ABV$) or $x$-intercepts, run `FMLA 01` on $ax^2+bx+c=0$ to read $r_1, r_2$, then average $\\frac{r_1+r_2}{2}$ for the vertex $x$-coordinate!',
          zh: '計拋物線三角形面積時，先用 `FMLA 01` 讀出兩 $x$ 截距 $r_1, r_2$，再取平均數 $\\frac{r_1+r_2}{2}$ 即得頂點 $x$ 坐標！',
        },
      },
    ],
    glossary: [
      {
        id: 'fun-g1',
        en: 'vertex',
        zh: '頂點',
        hint: {
          en: 'Turning point $(h, k)$ of the parabola (highest point if $a < 0$, lowest if $a > 0$).',
          zh: '拋物線的轉向點 $(h, k)$（開口向下為最高點，向上為最低點）。',
        },
        matchTerms: ['vertex', '頂點'],
      },
      {
        id: 'fun-g2',
        en: 'axis of symmetry',
        zh: '對稱軸',
        hint: {
          en: 'Vertical line $x = h$ passing through the vertex and midpoint of any horizontal chord $AB$.',
          zh: '垂直線 $x = h$，貫穿頂點及任何水平弦 $AB$ 的中點。',
        },
        matchTerms: ['axis of symmetry', 'symmetry', '對稱軸'],
      },
      {
        id: 'fun-g3',
        en: 'x-intercept / y-intercept',
        zh: 'x 截距／y 截距',
        hint: {
          en: '$x$-intercept: value of $x$ where $y = 0$; $y$-intercept: value of $y$ where $x = 0$.',
          zh: '$x$ 截距是 $y=0$ 時的 $x$ 值；$y$ 截距是 $x=0$ 時的 $y$ 值。',
        },
        matchTerms: ['intercept', '截距'],
      },
      {
        id: 'fun-g4',
        en: 'opens upwards / downwards',
        zh: '開口向上／向下',
        hint: {
          en: 'Coefficient of $x^2$: positive $\\Rightarrow$ opens upwards; negative $\\Rightarrow$ opens downwards.',
          zh: '$x^2$ 係數為正數時開口向上，負數時開口向下。',
        },
        matchTerms: ['opens', 'upwards', 'downwards', 'maximum', 'minimum', '開口', '極大值', '極小值'],
      },
      {
        id: 'fun-g5',
        en: 'horizontal straight line',
        zh: '水平直線',
        hint: {
          en: 'All points on a horizontal line $y = k$ share the exact same $y$-coordinate.',
          zh: '水平直線 $y = k$ 上所有點的 $y$ 坐標完全相同。',
        },
        matchTerms: ['horizontal', '水平直線', '水平線'],
      },
    ],
  },

  polynomials: {
    nodeId: 'polynomials',
    formulas: [
      {
        id: 'ply-f1',
        title: { en: 'Remainder Theorem', zh: '餘式定理' },
        latex: '\\text{Remainder of } f(x) \\div (mx - n) = f\\!\\left(\\frac{n}{m}\\right)',
        watchOut: {
          en: 'Always set the divisor equal to $0$ to get the substitution value! Dividing by $(x + 2)$ means substitute $x = -2$, NOT $+2$.',
          zh: '必須先令除式等於 $0$ 求代入值：除以 $(x + 2)$ 要代入 $x = -2$，而非 $+2$！',
        },
      },
      {
        id: 'ply-f2',
        title: { en: 'Factor Theorem', zh: '因式定理' },
        latex: '(mx - n) \\text{ is a factor of } f(x) \\iff f\\!\\left(\\frac{n}{m}\\right) = 0',
        watchOut: {
          en: '"Divisible by $(x - a)$" means the remainder is $0$, so set $f(a) = 0$ immediately.',
          zh: '「可被 $(x - a)$ 整除」即餘數為 $0$，立即列式 $f(a) = 0$。',
        },
      },
      {
        id: 'ply-f3',
        title: { en: 'Division Algorithm', zh: '多項式除法算式' },
        latex: 'P(x) = D(x) \\cdot Q(x) + R(x)',
        watchOut: {
          en: 'Dividend $=$ Divisor $\\times$ Quotient $+$ Remainder. Don’t forget to distribute negative signs when expanding.',
          zh: '被除式 $=$ 除式 $\\times$ 商式 $+$ 餘式，展開時留意負號分配。',
        },
      },
    ],
    shortcuts: [
      {
        id: 'ply-s1',
        title: { en: 'Identity Constants: Plug $x = 0$ & $x = 1$', zh: '恆等式求常數：先代 $x = 0$ 與 $x = 1$' },
        tip: {
          en: 'For identity questions ($\\equiv$), avoid full expansion first—try substituting smart values like $x = 0$ (kills all $x$-terms!) or values that zero out a bracket.',
          zh: '遇上恆等式（$\\equiv$）求未知常數，先代 $x = 0$ 或令某括號為 $0$ 的數值，比全式展開快一倍！',
        },
        exampleLatex: 'x = 0 \\Rightarrow \\text{constant term instantly}',
      },
      {
        id: 'ply-s2',
        title: { en: 'Check Sign of Divisor Zero Twice', zh: '雙重核對除式零點正負' },
        tip: {
          en: 'Write $2x + 3 = 0 \\Rightarrow x = -\\frac{3}{2}$ explicitly before keying into your calculator—sign flips on divisors are the #1 Paper 2 polynomial trap.',
          zh: '按計算機前先寫出 $2x + 3 = 0 \\Rightarrow x = -\\frac{3}{2}$，避免漏負號踩中卷二頭號陷阱。',
        },
      },
    ],
    casioTips: [
      {
        id: 'ply-c1',
        title: { en: 'Zero-Error Remainder Theorem via STO X', zh: '餘式定理用 STO X 零出錯代入' },
        keys: ['(-)', '3', '÷', '2', 'SHIFT', 'RCL', 'X', 'EXE'],
        tip: {
          en: 'Store the divisor zero directly into `X` (e.g. for $2x+3$, key `(-) 3 ÷ 2 SHIFT RCL )`). Then type the polynomial using `ALPHA X` (`2X^3 - 5X^2 + X - 4`) and press `EXE`—press `a b/c` for an exact fractional remainder!',
          zh: '把除式零點直接存入 `X`（例如除以 $2x+3$ 按 `(-) 3 ÷ 2 SHIFT RCL )`），再以 `ALPHA X` 鍵入整條多項式按 `EXE`，按 `a b/c` 即可得準確分數餘數！',
        },
      },
      {
        id: 'ply-c2',
        title: { en: 'Test Factor Theorem Choices in 10 Seconds', zh: '用 Replay 鍵 10 秒試出因式' },
        keys: ['▲', 'SHIFT', 'RCL', 'X', 'EXE'],
        tip: {
          en: 'Once your polynomial is typed in terms of `X`, just store each option’s root into `X` and press `▲` `EXE` to re-run—whichever gives `0` is the exact factor!',
          zh: '打好含 `X` 的多項式後，只需逐一將選項的根存入 `X` 再按 `▲` `EXE`，得出 `0` 即為正確因式！',
        },
      },
    ],
    glossary: [
      {
        id: 'ply-g1',
        en: 'remainder',
        zh: '餘數／餘式',
        hint: {
          en: 'Leftover value after dividing $f(x)$ by a linear divisor: equals $f(\\text{zero of divisor})$.',
          zh: '多項式相除後的餘項，可用餘式定理直接代入求得。',
        },
        matchTerms: ['remainder', '餘數', '餘式'],
      },
      {
        id: 'ply-g2',
        en: 'divisible by / factor',
        zh: '可被⋯整除／因式',
        hint: {
          en: 'Exact division with zero remainder: $f(\\text{root}) = 0$.',
          zh: '整除代表餘數等於 $0$，可用因式定理設 $f(a) = 0$。',
        },
        matchTerms: ['divisible', 'factor', '整除', '因式'],
      },
      {
        id: 'ply-g3',
        en: 'quotient',
        zh: '商式',
        hint: {
          en: 'The polynomial result $Q(x)$ of dividing $P(x)$ by $D(x)$.',
          zh: '被除式除以除式所得的商 $Q(x)$。',
        },
        matchTerms: ['quotient', '商式', '商'],
      },
      {
        id: 'ply-g4',
        en: 'identity',
        zh: '恆等式',
        hint: {
          en: 'True for ALL values of $x$: matching powers of $x$ on both sides have equal coefficients.',
          zh: '對所有 $x$ 值皆成立，等號兩邊同次項係數完全相等。',
        },
        matchTerms: ['identity', 'identical', '恆等式', '恆等'],
      },
    ],
  },

  variations: {
    nodeId: 'variations',
    formulas: [
      {
        id: 'var-f1',
        title: { en: 'Direct & Inverse Variation', zh: '正變與反變' },
        latex: '\\text{Direct: } y = kx, \\quad \\text{Inverse: } y = \\frac{k}{x} \\;(k \\neq 0)',
        watchOut: {
          en: 'Check power/root wording carefully: "square of $x$" is $x^2$; "square root of $x$" is $\\sqrt{x}$!',
          zh: '看清字眼：「$x$ 的平方」是 $x^2$，「$x$ 的平方根」是 $\\sqrt{x}$！',
        },
      },
      {
        id: 'var-f2',
        title: { en: 'Joint Variation', zh: '聯變' },
        latex: 'z \\text{ varies directly as } x \\text{ and inversely as } y^2 \\Rightarrow z = \\frac{kx}{y^2}',
        watchOut: {
          en: 'Direct factors go in the **numerator**; inverse factors go in the **denominator**, with ONE shared constant $k$.',
          zh: '正變變數放**分子**，反變變數放**分母**，整條聯變式只需**一個**非零常數 $k$。',
        },
      },
      {
        id: 'var-f3',
        title: { en: 'Partial Variation', zh: '部分變' },
        latex: 'y = k_1 + k_2 x \\quad \\text{or} \\quad y = k_1 x + k_2 x^2',
        watchOut: {
          en: 'Partial variation ALWAYS needs **TWO distinct constants** ($k_1, k_2$) solved from two given data pairs.',
          zh: '部分變必須設**兩個獨立常數**（$k_1, k_2$），並用兩組數據聯立求解！',
        },
      },
    ],
    shortcuts: [
      {
        id: 'var-s1',
        title: { en: 'Percentage Change "Set Original = 1" Trick', zh: '變分百分變化「設原值 = 1」快算' },
        tip: {
          en: 'For Paper 2 variation % change (e.g. $x$ increases by $20\\%$, $y$ decreases by $25\\%$), ignore $k$ and set original $x = 1, y = 1$, then compute the new ratio directly!',
          zh: '計算變分百分變化時無需理會 $k$：直接設各原變數為 $1$，代入新倍率（如 $1.2$、$0.75$）算出新值再減 $1$！',
        },
        exampleLatex: 'z_{\\text{new}} = \\frac{(1 + p\\%)^a}{(1 - q\\%)^b} \\Rightarrow \\Delta\\% = (z_{\\text{new}} - 1) \\times 100\\%',
      },
      {
        id: 'var-s2',
        title: { en: 'Direction Sanity Check to Eliminate Choices', zh: '先看增減方向即刪一半選項' },
        tip: {
          en: 'If the numerator grows and the denominator shrinks, $z$ MUST increase—immediately strike out every "decreases" option!',
          zh: '若分子增大而分母縮小，結果必定增加——立即刪去所有「減少」選項！',
        },
      },
    ],
    casioTips: [
      {
        id: 'var-c1',
        title: { en: 'One-Step Variation % Change Calculation', zh: '變分百分變化一行按機法' },
        keys: ['(', '1.2', 'x²', '÷', '0.75', '−', '1', ')', '×', '100', 'EXE'],
        tip: {
          en: 'Skip $k$ completely: key `(new numerator ÷ new denominator − 1) × 100`. A positive readout is `% increase`; a negative readout is `% decrease`!',
          zh: '不用理會 $k$：直接按 `(新分子倍率 ÷ 新分母倍率 − 1) × 100`——正數代表百分增加，負數代表百分減少！',
        },
      },
      {
        id: 'var-c2',
        title: { en: 'Solve Partial Variation $k_1, k_2$ with Simultaneous Prog', zh: '用聯立方程 Program 秒解部分變 $k_1, k_2$' },
        keys: ['Prog', '1', 'EXE'],
        tip: {
          en: 'If you have the standard HKDSE **Simultaneous Linear Equations** program installed on your fx-50FH II, enter both $(x_1, y_1)$ and $(x_2, y_2)$ rows to read $k_1$ and $k_2$ instantly without algebra slips!',
          zh: '如你的 fx-50FH II 已輸入 HKDSE 必備「二元一次聯立方程」Program，直接輸入兩組數據係數即可零失誤讀出 $k_1$ 及 $k_2$！',
        },
      },
    ],
    glossary: [
      {
        id: 'var-g1',
        en: 'varies directly as',
        zh: '隨⋯正變',
        hint: {
          en: 'Multiply by constant $k$: $y = kx$ (or $kx^2$, $k\\sqrt{x}$).',
          zh: '寫成乘積形式 $y = kx$（留意平方或平方根）。',
        },
        matchTerms: ['varies directly', 'directly as', '正變'],
      },
      {
        id: 'var-g2',
        en: 'varies inversely as',
        zh: '隨⋯反變',
        hint: {
          en: 'Put variable in the denominator: $y = \\frac{k}{x}$.',
          zh: '變數置於分母：$y = \\frac{k}{x}$。',
        },
        matchTerms: ['varies inversely', 'inversely as', '反變'],
      },
      {
        id: 'var-g3',
        en: 'varies jointly as',
        zh: '隨⋯聯變',
        hint: {
          en: 'Proportional to the product of two or more variables with a single constant $k$.',
          zh: '同時隨多個變數的積變化，共用一個常數 $k$。',
        },
        matchTerms: ['varies jointly', 'jointly', '聯變'],
      },
      {
        id: 'var-g4',
        en: 'partly constant and partly varies',
        zh: '一部分為常數，一部分隨⋯正變（部分變）',
        hint: {
          en: 'Sum of two parts with separate constants: $y = k_1 + k_2 x$ (or $k_1 x + k_2 x^2$).',
          zh: '兩部分相加並設兩個常數：$y = k_1 + k_2 x$。',
        },
        matchTerms: ['partly', 'partial', '部分變', '一部分'],
      },
    ],
  },

  coordinate_geometry: {
    nodeId: 'coordinate_geometry',
    formulas: [
      {
        id: 'coo-f1',
        title: { en: 'Slope, Mid-point & Distance', zh: '斜率、中點與距離公式' },
        latex: 'm = \\frac{y_2-y_1}{x_2-x_1},\\; M = \\left(\\frac{x_1+x_2}{2},\\frac{y_1+y_2}{2}\\right),\\; d = \\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}',
        watchOut: {
          en: 'Slope is **rise ($y$) over run ($x$)**; Mid-point **adds** coordinates; Distance **subtracts** coordinates and takes the square root.',
          zh: '斜率是 $y$ 差除以 $x$ 差；中點用**加**再除 $2$；距離用**減**再平方和開方。',
        },
      },
      {
        id: 'coo-f2',
        title: { en: 'General Form $Ax + By + C = 0$', zh: '直線一般式 $Ax + By + C = 0$' },
        latex: 'm = -\\frac{A}{B}, \\quad x\\text{-int} = -\\frac{C}{A}, \\quad y\\text{-int} = -\\frac{C}{B}',
        watchOut: {
          en: 'Every formula carries a **minus sign** when all terms sit on the LHS ($= 0$).',
          zh: '當所有項移至左邊等於 $0$ 時，斜率與兩截距公式前面全部皆有**負號**！',
        },
      },
      {
        id: 'coo-f3',
        title: { en: 'Parallel & Perpendicular Lines', zh: '平行線與垂直線條件' },
        latex: 'L_1 \\parallel L_2 \\iff m_1 = m_2; \\quad L_1 \\perp L_2 \\iff m_1 m_2 = -1',
        watchOut: {
          en: 'Perpendicular slope = **flip fraction AND flip sign** (e.g. $\\frac{2}{3} \\perp -\\frac{3}{2}$).',
          zh: '垂直斜率必為**負倒數**（分數上下倒轉兼變號，如 $\\frac{2}{3} \\perp -\\frac{3}{2}$）。',
        },
      },
    ],
    shortcuts: [
      {
        id: 'coo-s1',
        title: { en: 'Paper 2 "Plug Point Into Options" Trick', zh: '求直線方程「代點入選項」秒刪法' },
        tip: {
          en: 'Asked for the equation of a line passing through $(x_0, y_0)$ (or a perpendicular bisector passing through mid-point $M$)? Plug $(x_0, y_0)$ into choices A–D first—any choice not giving $0$ is eliminated immediately!',
          zh: '求通過已知點 $(x_0, y_0)$（或中點 $M$）的直線方程？先把坐標代入 A–D 選項，凡不等於 $0$ 者一秒排除！',
        },
      },
      {
        id: 'coo-s2',
        title: { en: 'Perpendicular Swap Trick for $Ax + By + C = 0$', zh: '一般式垂直線「交換係數變一號」口訣' },
        tip: {
          en: 'Any line perpendicular to $Ax + By + C = 0$ immediately has the form **$Bx - Ay + k = 0$**—swap $A, B$, flip the middle sign, then plug in $(x_0, y_0)$ to find $k$!',
          zh: '垂直於 $Ax + By + C = 0$ 的直線必可寫成 **$Bx - Ay + k = 0$**：將 $A, B$ 對調並改中間符號，再代已知點求 $k$！',
        },
        exampleLatex: '2x + 3y - 5 = 0 \\;\\perp\\; 3x - 2y + k = 0',
      },
    ],
    casioTips: [
      {
        id: 'coo-c1',
        title: { en: '1-Step Distance via Built-In Pol(Δx, Δy)', zh: '內置 Pol(Δx, Δy) 一鍵算兩點距離' },
        keys: ['SHIFT', '+', 'Δx', ',', 'Δy', ')', 'EXE'],
        tip: {
          en: 'Casio fx-50FH II’s built-in `Pol(` (`SHIFT +`) computes $\\sqrt{\\Delta x^2 + \\Delta y^2}$ directly! Example: for $P(1, -2)$ and $Q(4, 2)$, key `Pol(3, 4) EXE` → displays `5` instantly (zero bracket errors!).',
          zh: '按 `SHIFT +` 呼出內置 `Pol(` 並輸入 `(Δx, Δy)` 即直接算出 $\\sqrt{\\Delta x^2 + \\Delta y^2}$！例如 `Pol(3, 4) EXE` 一秒顯示 `5`，完全免去開方括號出錯！',
        },
        exampleLatex: '\\text{Pol}(x_2 - x_1,\\; y_2 - y_1) = \\sqrt{\\Delta x^2 + \\Delta y^2}',
      },
      {
        id: 'coo-c2',
        title: { en: 'Check Line Intersections with Simultaneous Prog or STO', zh: '用聯立 Program 或 STO X、Y 驗交點' },
        keys: ['Prog', '1', 'EXE'],
        tip: {
          en: 'Rewrite both lines as $a_1 x + b_1 y = c_1$ and $a_2 x + b_2 y = c_2$ (watch the sign of $c$ moved to RHS!) to solve via your Simultaneous Linear Equations `Prog`, OR store candidate `(X, Y)` and check both equations give `0`.',
          zh: '把兩條直線寫成 $a_1 x + b_1 y = c_1$（常數移往右邊要變號！）即可用聯立方程 Program 讀出交點；或直接把選項存入 `X, Y` 核對兩式是否為 `0`！',
        },
      },
    ],
    glossary: [
      {
        id: 'coo-g1',
        en: 'slope / gradient',
        zh: '斜率',
        hint: {
          en: 'Steepness of a straight line: $m = \\frac{y_2 - y_1}{x_2 - x_1} = -\\frac{A}{B}$.',
          zh: '直線的傾斜度：$m = \\frac{y_2 - y_1}{x_2 - x_1} = -\\frac{A}{B}$。',
        },
        matchTerms: ['slope', 'gradient', '斜率'],
      },
      {
        id: 'coo-g2',
        en: 'perpendicular',
        zh: '垂直',
        hint: {
          en: 'Meeting at $90^\\circ$: product of slopes equals $-1$ ($m_1 m_2 = -1$).',
          zh: '兩線成 $90^\\circ$ 直角，斜率乘積為 $-1$（$m_1 m_2 = -1$）。',
        },
        matchTerms: ['perpendicular', '垂直'],
      },
      {
        id: 'coo-g3',
        en: 'perpendicular bisector',
        zh: '垂直平分線',
        hint: {
          en: 'Line perpendicular to $AB$ ($m_1 m_2 = -1$) AND passing through the mid-point $M$ of $AB$.',
          zh: '既垂直於線段 $AB$（$m_1 m_2 = -1$），又穿過 $AB$ 中點 $M$ 的直線。',
        },
        matchTerms: ['perpendicular bisector', 'bisector', '垂直平分線'],
      },
      {
        id: 'coo-g4',
        en: 'point of intersection',
        zh: '交點',
        hint: {
          en: 'The coordinate $(x, y)$ that satisfies BOTH straight-line equations simultaneously.',
          zh: '同時滿足兩條直線方程的坐標 $(x, y)$。',
        },
        matchTerms: ['intersection', 'intersect', 'cuts', '交點', '相交'],
      },
      {
        id: 'coo-g5',
        en: 'mid-point',
        zh: '中點',
        hint: {
          en: 'Halfway point between $A$ and $B$: $\\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right)$.',
          zh: '兩點正中間坐標：$\\left(\\frac{x_1+x_2}{2}, \\frac{y_1+y_2}{2}\\right)$。',
        },
        matchTerms: ['mid-point', 'midpoint', '中點'],
      },
      {
        id: 'coo-g6',
        en: 'x-intercept / y-intercept',
        zh: 'x 截距／y 截距',
        hint: {
          en: 'Point where the line cuts the $x$-axis ($y = 0$) or $y$-axis ($x = 0$).',
          zh: '直線與 $x$ 軸（$y=0$）或 $y$ 軸（$x=0$）的交點數值。',
        },
        matchTerms: ['intercept', 'x-axis', 'y-axis', '截距', 'x 軸', 'y 軸'],
      },
    ],
  },

  inequalities: {
    nodeId: 'inequalities',
    formulas: [
      {
        id: 'inq-f1',
        title: { en: 'Negative Multiplication / Division Rule', zh: '乘除負數反轉不等號法則' },
        latex: '-ax > b \\iff x < -\\frac{b}{a} \\quad (a > 0)',
        watchOut: {
          en: 'Adding/subtracting NEVER flips the sign. Only multiplying or dividing by a **negative** number flips $<$ to $>$ (and $\\le$ to $\\ge$).',
          zh: '加減移項永不反轉不等號；只有兩邊同乘或同除**負數**時才須反轉不等號！',
        },
      },
      {
        id: 'inq-f2',
        title: { en: 'Compound "AND" vs. "OR" Logic', zh: '複合不等式「及」與「或」規則' },
        latex: '\\text{AND } (\\cap): \\text{overlap (tighter)}; \\quad \\text{OR } (\\cup): \\text{union (wider)}',
        watchOut: {
          en: 'For same-direction rays like $x < 2$ and $x < 5$: **AND** keeps $x < 2$; **OR** keeps $x < 5$!',
          zh: '同向解線（如 $x < 2$ 與 $x < 5$）：「**及**」取較嚴格的 $x < 2$，「**或**」取較寬鬆的 $x < 5$！',
        },
      },
      {
        id: 'inq-f3',
        title: { en: 'Integer Count Formula', zh: '區間整數個數公式' },
        latex: '\\text{Count from } m \\text{ to } n \\text{ inclusive} = n - m + 1',
        watchOut: {
          en: 'Check strict ($<, >$) vs inclusive ($\\le, \\ge$) endpoints first, and remember **$0$ is an integer**!',
          zh: '先分清端點是否包含（空心點不含、實心點含），並緊記 **$0$ 也是整數**！',
        },
      },
    ],
    shortcuts: [
      {
        id: 'inq-s1',
        title: { en: 'Paper 2 "Test One Smart Number" Eliminator', zh: '卷二「代試點數」極速排除法' },
        tip: {
          en: 'Compare options A–D and pick a test number (like $x = 0$ or a number right between two boundaries) that is TRUE in 2 options and FALSE in the other 2. Plug it into the question to eliminate 2 choices in 5 seconds!',
          zh: '先看 A–D 選項的差異，揀一個測試值（如 $x = 0$ 或兩邊界之間的整數）代回原題驗證真偽，5 秒即刪去一半錯誤選項！',
        },
      },
      {
        id: 'inq-s2',
        title: { en: 'EMI Inequality Keyword Translation', zh: 'EMI 應用題關鍵字即時轉換' },
        tip: {
          en: '**at most / not more than / not greater than** $\\rightarrow \\le$; **at least / not less than** $\\rightarrow \\ge$; **fewer than / less than** $\\rightarrow <$; **exceeds / more than** $\\rightarrow >$.',
          zh: '**at most / not more than** $\\rightarrow \\le$；**at least / not less than** $\\rightarrow \\ge$；**less than** $\\rightarrow <$；**more than / exceeds** $\\rightarrow >$。',
        },
      },
    ],
    casioTips: [
      {
        id: 'inq-c1',
        title: { en: 'Test Boundary & Neighbour Integers with STO X', zh: '用 STO X 驗算不等號方向與邊界整數' },
        keys: ['3', 'SHIFT', 'RCL', 'X', 'EXE'],
        tip: {
          en: 'Not sure whether $x < 4$ or $x > 4$, or whether $3$ or $4$ is the greatest integer? Store `3 → X` (`3 SHIFT RCL )`), evaluate `LHS − RHS` on your fx-50FH II, then store `4 → X` and press `▲ EXE` to be 100% certain!',
          zh: '怕除負數漏變號或最大整數差 $1$？先把候選整數存入 `X` 計算 `左式 − 右式`，再存入相鄰整數按 `▲ EXE` 重算一次，百份百零失誤！',
        },
      },
      {
        id: 'inq-c2',
        title: { en: 'Exact Fractional Bounds via a b/c', zh: '用 a b/c 核對分數邊界與整數截斷' },
        keys: ['÷', 'EXE', 'a b/c'],
        tip: {
          en: 'When solving word problems like $6x \\le 47$, key `47 ÷ 6 EXE` (`7.8333...`) to see immediately that the greatest integer is `7` (NOT rounded up to `8`!).',
          zh: '遇到應用題（如 $6x \\le 47$），按 `47 ÷ 6 EXE` 見 `7.8333...`，立即確定最大整數是 `7`（不可四捨五入進成 `8`！）。',
        },
      },
    ],
    glossary: [
      {
        id: 'inq-g1',
        en: 'at most / not more than',
        zh: '不多於（≤）',
        hint: {
          en: 'Includes the upper limit: translates to $\\le$ (less than or equal to).',
          zh: '包含上限值，翻譯為 $\\le$（小於或等於）。',
        },
        matchTerms: ['at most', 'not more than', 'not greater than', '不多於', '不大於'],
      },
      {
        id: 'inq-g2',
        en: 'at least / not less than',
        zh: '不少於（≥）',
        hint: {
          en: 'Includes the lower limit: translates to $\\ge$ (greater than or equal to).',
          zh: '包含下限值，翻譯為 $\\ge$（大於或等於）。',
        },
        matchTerms: ['at least', 'not less than', '不少於', '不小於'],
      },
      {
        id: 'inq-g3',
        en: 'compound inequality (and / or)',
        zh: '複合不等式（及／或）',
        hint: {
          en: '**and** requires BOTH inequalities to hold (overlap); **or** requires AT LEAST ONE to hold (union).',
          zh: '「**及**」須同時滿足兩式（取重疊）；「**或**」只需滿足其中一式（取併集）。',
        },
        matchTerms: ['compound', 'and', 'or', '複合', '及', '或'],
      },
      {
        id: 'inq-g4',
        en: 'greatest / least integer',
        zh: '最大／最小整數',
        hint: {
          en: 'Largest or smallest whole number ($\\dots, -2, -1, 0, 1, 2, \\dots$) that satisfies the inequality.',
          zh: '滿足不等式的最大或最小整數（緊記包括 $0$ 及負整數）。',
        },
        matchTerms: ['greatest', 'least', 'maximum', 'integer', 'integers', '最大', '最小', '最多', '整數'],
      },
      {
        id: 'inq-g5',
        en: 'number line (open vs. closed dot)',
        zh: '數線（空心點與實心點）',
        hint: {
          en: 'Hollow circle ($\\circ$) excludes the endpoint ($<, >$); solid dot ($\\bullet$) includes it ($\\le, \\ge$).',
          zh: '空心點（$\\circ$）代表不含端點（$<, >$）；實心點（$\\bullet$）代表包含端點（$\\le, \\ge$）。',
        },
        matchTerms: ['number line', '數線'],
      },
    ],
  },
};
