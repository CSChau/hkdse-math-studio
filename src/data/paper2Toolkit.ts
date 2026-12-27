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
          en: 'Unsure which simplified index expression or subject formula is right? Substitute small primes like $a = 2, b = 3$ into the question and test choices A–D on your calculator.',
          zh: '對化簡或主項變換沒把握？可代入簡單數字（如 $a = 2, b = 3$）用計算機核對原式與 A–D 選項數值是否一致。',
        },
        exampleLatex: 'x = 2, y = 3 \\Rightarrow \\text{compare LHS vs A–D}',
      },
      {
        id: 'ind-s2',
        title: { en: 'Eliminate Negative-Index Traps First', zh: '先以正指數與係數秒刪錯誤選項' },
        tip: {
          en: 'Check the numerical coefficient first (e.g. $2^3 = 8$, not $6$)—this alone usually eliminates 2 choices immediately.',
          zh: '先核對常數係數（如 $2^3 = 8$ 而非 $6$）及目標指數的正負，往往一秒即可排除兩個錯誤選項。',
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
        title: { en: 'Factorization Expansion / Plug-In Test', zh: '因式分解卷二代值驗算' },
        tip: {
          en: 'Plug $x = 2, y = 3$ (avoid $0$ or $1$) into the given expression and into options A–D—only the fully equivalent factorization matches.',
          zh: '代入 $x = 2, y = 3$（避免代 $0$ 或 $1$）比較原式與四個選項的值，並剔除未完全分解的選項。',
        },
      },
      {
        id: 'fac-s3',
        title: { en: 'Equal Selling Price Trap Alert', zh: '同售價一賺一蝕必為「虧蝕」' },
        tip: {
          en: 'When two items sell for the **same selling price** with $+p\\%$ gain on one and $-p\\%$ loss on the other, the net result is ALWAYS a **loss**—immediately cross out "no gain no loss" and any "gain" choice!',
          zh: '兩件貨品以**相同售價**售出且一賺 $p\\%$、一蝕 $p\\%$，整體結果**必定虧蝕**——立即刪去「無盈虧」及「盈利」選項！',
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
      {
        id: 'fun-s3',
        title: { en: 'Negative Input Brackets Rule', zh: '代負數必加括號法則' },
        tip: {
          en: 'When evaluating $f(-a)$, always write $(-a)^2 = +a^2$, and in $f(a) - f(-a)$ remember even powers ($x^2$) and constants ($+k$) cancel completely!',
          zh: '計算 $f(-a)$ 時務必寫成 $(-a)^2 = +a^2$；求 $f(a) - f(-a)$ 時，$x^2$ 項與常數 $+k$ 會自動抵消！',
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
};
