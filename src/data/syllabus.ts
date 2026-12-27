import type { SkillNodeId, SyllabusNode } from '../types';

/**
 * Strict HKDSE Mathematics (Compulsory Part — Foundation Topics) Syllabus Map.
 * Non-Foundation (NF) topics are explicitly documented and strictly excluded
 * across all procedural question generators and hints.
 */
export const NON_FOUNDATION_EXCLUSION_KEYWORDS: readonly string[] = [
  'complex number',
  'imaginary',
  'discriminant proof',
  'sum of roots',
  'product of roots',
  'alpha + beta',
  'alpha * beta',
  'logarithm',
  'log_',
  'ln(',
  'exponential equation',
  'rational index',
  'fractional index',
  'sum of cubes',
  'difference of cubes',
  'completing the square',
  'hcf of polynomials',
  'lcm of polynomials',
  'graph transformation',
  'equation of circle',
  'quadratic inequality',
  'linear programming',
  'feasible region',
  '復數',
  '複數',
  '對數',
  '指數方程',
  '分數指數',
  '立方和',
  '立方差',
  '配方法',
  '兩根之和',
  '兩根之積',
  '圓的方程',
  '二次不等式',
  '線性規劃',
];

export const SYLLABUS_NODES: SyllabusNode[] = [
  {
    id: 'indices_subject',
    order: 1,
    codePrefix: 'IND',
    title: {
      en: 'Laws of Indices & Change of Subject',
      zh: '指數定律與主項變換',
    },
    shortTitle: {
      en: 'Indices & Subject',
      zh: '指數與主項',
    },
    subtitle: {
      en: 'Integral index manipulation with positive indices and algebraic formula transposition.',
      zh: '整數指數化簡（正指數表示）及公式主項變換。',
    },
    foundationTopics: [
      {
        en: 'Laws of integral indices (positive, zero, and negative integer powers)',
        zh: '整數指數定律（正整數、零及負整數指數）',
      },
      {
        en: 'Expressing simplified algebraic fractions with positive indices only',
        zh: '以正指數表示化簡後的代數分式',
      },
      {
        en: 'Change of subject involving linear terms, brackets, fractions, and factoring out the subject',
        zh: '涉及一次項、括號、分式及抽公因式的主項變換',
      },
    ],
    excludedNonFoundation: [
      {
        en: 'Rational/fractional indices and exponential/logarithmic equations (NF)',
        zh: '有理數／分數指數、指數方程及對數方程（非基礎課題）',
      },
    ],
    tiers: [
      {
        tier: 1,
        title: { en: 'Single Law & 1-Step Isolation', zh: '單一定律與一步移項' },
        focus: { en: 'Product/power laws with positive powers; simple linear isolation.', zh: '正整數乘冪定律；基礎一步主項變換。' },
      },
      {
        tier: 2,
        title: { en: 'Combined Laws & Linear Subject', zh: '組合定律與一次主項' },
        focus: { en: 'Numeric coefficients under powers; 2-step linear formulas.', zh: '係數次方與商定律；兩步一次公式變換。' },
      },
      {
        tier: 3,
        title: { en: 'Negative Indices & Fractional Formulas', zh: '負指數化簡與分式公式' },
        focus: { en: 'Convert negative indices to positive indices; clear denominators.', zh: '負指數轉正指數；去分母及展開括號。' },
      },
      {
        tier: 4,
        title: { en: 'Multi-Variable Brackets & Dual-Side Subject', zh: '多變數括號與兩邊主項' },
        focus: { en: 'HKDSE Q1 multi-variable fractions; factoring out repeated subject.', zh: 'HKDSE 卷一風格多變數指數化簡；同項歸邊抽公因式。' },
      },
      {
        tier: 5,
        title: { en: 'HKDSE Paper 1 Exam Synthesis', zh: 'HKDSE 卷一實戰綜合題' },
        focus: { en: 'Negative outer powers with numeric bases; rational formulas with subject in numerator & denominator.', zh: '負括號指數配數字底數；分子分母同含主項的分式變換。' },
      },
    ],
    prerequisites: [],
    accentColor: '#0F766E',
  },
  {
    id: 'factorization_percent',
    order: 2,
    codePrefix: 'FAC',
    title: {
      en: 'Factorization & Percentages',
      zh: '因式分解與百分法',
    },
    shortTitle: {
      en: 'Factorization & %',
      zh: '因式分解與百分法',
    },
    subtitle: {
      en: 'Complete polynomial factorization using identities/grouping and real-world financial percentage analysis.',
      zh: '運用恆等式與併項法作因式分解，以及買賣折扣與複利息百分法計算。',
    },
    foundationTopics: [
      {
        en: 'Common factor extraction, grouping terms, identities (difference of squares, perfect squares), cross-method',
        zh: '提取公因式、併項法、平方差與完全平方恆等式、十字相乘法',
      },
      {
        en: 'Percentage change, marked price, discount %, profit/loss %, reverse percentages',
        zh: '百分變化、標價與折扣、盈利／虧蝕百分率、逆向求原值',
      },
      {
        en: 'Successive percentage changes and discrete compound interest',
        zh: '連續百分變化及複利息計算',
      },
    ],
    excludedNonFoundation: [
      {
        en: 'Sum/difference of two cubes and geometric-series loan amortization (NF)',
        zh: '立方和／立方差分解及等比數列貸款攤還（非基礎課題）',
      },
    ],
    tiers: [
      {
        tier: 1,
        title: { en: 'HCF Factoring & Core Percentages', zh: '提取公因式與基礎百分法' },
        focus: { en: 'Extracting common factors; direct percentage increase/decrease.', zh: '提取最大公因式；基礎百分數增減。' },
      },
      {
        tier: 2,
        title: { en: 'Identities, Cross-Method & Discounts', zh: '平方差、十字相乘法與折扣' },
        focus: { en: 'Difference of two squares, monic quadratics, selling price after discount.', zh: '平方差公式、簡易二次式分解、折扣後售價。' },
      },
      {
        tier: 3,
        title: { en: 'Multi-Step Factoring & Reverse %', zh: '多步因式分解與逆向百分法' },
        focus: { en: 'Multi-step common factor + identity; finding original cost from profit/loss%.', zh: '提取公因式配恆等式；由售價與盈利／虧蝕百分率反求成本。' },
      },
      {
        tier: 4,
        title: { en: 'HKDSE Grouping & Compound Interest', zh: 'HKDSE 併項法與複利息' },
        focus: { en: '4-term grouping with identities; successive % change & compounding.', zh: '四項併項法配合恆等式；連續百分變化及複利息。' },
      },
      {
        tier: 5,
        title: { en: 'HKDSE Paper 1 Multi-Step Problems', zh: 'HKDSE 卷一多步綜合題' },
        focus: { en: 'Perfect-square minus square factorization; marked price -> discount -> profit % chains.', zh: '完全平方減平方分解；標價、折扣與盈利百分率連鎖題。' },
      },
    ],
    prerequisites: ['indices_subject'],
    accentColor: '#0D9488',
  },
  {
    id: 'quadratic_equations',
    order: 3,
    codePrefix: 'QUD',
    title: {
      en: 'Quadratic Equations',
      zh: '一元二次方程',
    },
    shortTitle: {
      en: 'Quadratics',
      zh: '一元二次方程',
    },
    subtitle: {
      en: 'Solving quadratic equations in one unknown by factoring, square roots, and real-world modeling.',
      zh: '以因式分解法與取平方根法解一元二次方程，並應用於幾何與文字應用題。',
    },
    foundationTopics: [
      {
        en: 'Solving factored and standard quadratic equations by factor method and square-root method',
        zh: '以因式分解法及取平方根法解一元二次方程',
      },
      {
        en: 'Rearranging non-zero right-hand sides and avoiding root loss when handling common factors',
        zh: '將非零右方化為標準式及避免同除公因式引致漏根',
      },
      {
        en: 'Forming quadratic equations from given roots and Foundation geometry/area word problems',
        zh: '由已知根建立二次方程，以及處理基礎幾何／面積應用題並檢驗合理範圍',
      },
    ],
    excludedNonFoundation: [
      {
        en: 'Complex numbers, sum/product of roots (alpha + beta), and NF discriminant parameter proofs (NF)',
        zh: '複數、兩根之和與兩根之積，以及非基礎判別式參數證明（非基礎課題）',
      },
    ],
    tiers: [
      {
        tier: 1,
        title: { en: 'Zero-Product & Pure Square Roots', zh: '因式積為零性質與取平方根法' },
        focus: { en: 'Solving (x-p)(x-q)=0 and x^2=k^2 without dropping negative roots.', zh: '解因式方程及純二次方程（保留正負雙根）。' },
      },
      {
        tier: 2,
        title: { en: 'Standard Quadratic Solving (a = 1)', zh: '簡易二次方程標準式' },
        focus: { en: 'Factoring and solving x^2 + bx + c = 0 accurately.', zh: '運用十字相乘法解標準二次方程 x^2 + bx + c = 0。' },
      },
      {
        tier: 3,
        title: { en: 'General Quadratics & Non-Zero RHS', zh: '一般二次方程與非零右方整理' },
        focus: { en: 'Expanding brackets and moving all terms to LHS = 0 before factoring.', zh: '展開括號並移項令右方為零，再以因式分解法求解。' },
      },
      {
        tier: 4,
        title: { en: 'Common-Factor Traps & Known-Root Coefficients', zh: '公因式漏根陷阱與求未知係數' },
        focus: { en: 'Equations like (x-a)^2 = k(x-a); finding unknown k and the second root.', zh: '處理兩邊含相同因式之方程，及由一已知根求常數與另一根。' },
      },
      {
        tier: 5,
        title: { en: 'HKDSE Geometry & Modeling Applications', zh: 'HKDSE 幾何與情境應用題' },
        focus: { en: 'Rectangle border areas, Pythagoras sides, and consecutive integers with domain checks.', zh: '長方形面積、畢氏定理邊長及連續整數應用題（捨去不合理負根）。' },
      },
    ],
    prerequisites: ['factorization_percent'],
    accentColor: '#1D4ED8',
  },
  {
    id: 'functions_graphs',
    order: 4,
    codePrefix: 'FUN',
    title: {
      en: 'Functions & Graphs',
      zh: '函數與圖像',
    },
    shortTitle: {
      en: 'Functions & Graphs',
      zh: '函數與圖像',
    },
    subtitle: {
      en: 'Evaluating function notation and analyzing intercepts, symmetry, vertices, and extrema of linear and quadratic graphs.',
      zh: '掌握函數記號代換，並分析一次與二次函數圖像的截距、對稱軸、頂點及極值。',
    },
    foundationTopics: [
      {
        en: 'Function notation f(x), numeric & algebraic substitutions, solving for unknown constants',
        zh: '函數記號 f(x)、數值與代數代換及求未知常數',
      },
      {
        en: 'Features of linear graphs and quadratic graphs y = ax^2 + bx + c (opening, intercepts)',
        zh: '一次及二次圖像特徵（開口方向、x 截距及 y 截距）',
      },
      {
        en: 'Reading vertex, axis of symmetry, and max/min values from given vertex/intercept forms',
        zh: '從已給頂點式或截距式讀取頂點坐標、對稱軸及極大／極小值',
      },
    ],
    excludedNonFoundation: [
      {
        en: 'Algebraic completing the square, graph transformations f(x+h)/kf(x), and exp/log graphs (NF)',
        zh: '配方法轉頂點式、圖像變換 f(x+h)/kf(x) 及指數／對數圖像（非基礎課題）',
      },
    ],
    tiers: [
      {
        tier: 1,
        title: { en: 'Function Evaluation & y-Intercepts', zh: '函數求值與 y 截距' },
        focus: { en: 'Evaluating f(a) cleanly with brackets for negative inputs; reading c.', zh: '正確運用括號代入負數求值及讀取 y 截距。' },
      },
      {
        tier: 2,
        title: { en: 'Unknown Constants & x-Intercepts', zh: '求未知常數與 x 截距' },
        focus: { en: 'Finding k from f(a)=b; finding x-intercepts and opening direction.', zh: '由函數值求常數 k；求拋物線 x 截距與開口方向。' },
      },
      {
        tier: 3,
        title: { en: 'Vertex Form & Axis of Symmetry', zh: '頂點式與對稱軸判讀' },
        focus: { en: 'Reading vertex (h, k), symmetry x=h, and max/min from y = a(x-h)^2 + k.', zh: '直接由頂點式與雙截距對稱中點判讀頂點及極大／極小值。' },
      },
      {
        tier: 4,
        title: { en: 'Algebraic Substitution & Two-Point Fitting', zh: '代數式代換與兩點定函數' },
        focus: { en: 'Simplifying f(a+1) - f(a) or f(2x); solving for two unknown coefficients.', zh: '展開化簡複合函數代換式；由兩點求一次或二次函數係數。' },
      },
      {
        tier: 5,
        title: { en: 'HKDSE Coordinate Geometry & Graph Area', zh: 'HKDSE 拋物線與三角形面積綜合題' },
        focus: { en: 'Combining x-intercepts, vertex height, and geometric areas on quadratic graphs.', zh: '結合 x 截距、頂點高度求圖像所圍三角形面積與交點。' },
      },
    ],
    prerequisites: ['quadratic_equations'],
    accentColor: '#0369A1',
  },
  {
    id: 'polynomials',
    order: 5,
    codePrefix: 'PLY',
    title: {
      en: 'Polynomials',
      zh: '多項式',
    },
    shortTitle: {
      en: 'Polynomials',
      zh: '多項式',
    },
    subtitle: {
      en: 'Polynomial operations, division algorithm, Remainder Theorem, Factor Theorem, and cubic factorization.',
      zh: '多項式運算、除法算式、餘式定理、因式定理及三次多項式完全因式分解。',
    },
    foundationTopics: [
      {
        en: 'Degree, coefficients, expansion, polynomial identities, and long division algorithm',
        zh: '次數、係數、展開、多項式恆等式比較係數及長除法',
      },
      {
        en: 'Remainder Theorem for linear divisors (x - c) and (ax - b)',
        zh: '一次除式 (x - c) 及 (ax - b) 的餘式定理',
      },
      {
        en: 'Factor Theorem and complete factorization of cubic polynomials',
        zh: '因式定理與三次多項式完全因式分解',
      },
    ],
    excludedNonFoundation: [
      {
        en: 'HCF/LCM of polynomials and rational function manipulation beyond Foundation (NF)',
        zh: '多項式最大公因式／最小公倍式及非基礎有理函數運算（非基礎課題）',
      },
    ],
    tiers: [
      {
        tier: 1,
        title: { en: 'Structure & Polynomial Addition/Subtraction', zh: '多項式結構與加減運算' },
        focus: { en: 'Identifying degree/coefficients and combining like terms.', zh: '辨識次數、係數及進行多項式加減合併同類項。' },
      },
      {
        tier: 2,
        title: { en: 'Expansion Coefficients & Basic Remainder Theorem', zh: '展開係數與基礎餘式定理' },
        focus: { en: 'Targeted coefficient extraction and remainder when dividing by (x - c).', zh: '求展開式指定項係數及除以 (x - c) 之餘數。' },
      },
      {
        tier: 3,
        title: { en: 'General Linear Divisors (ax - b) & Factor Theorem', zh: '一般除式 (ax - b) 與因式定理' },
        focus: { en: 'Evaluating f(b/a) for remainders and finding k when (x - c) is a factor.', zh: '代入 f(b/a) 求餘數，並用因式定理求未知常數 k。' },
      },
      {
        tier: 4,
        title: { en: 'Identities & Polynomial Division Algorithm', zh: '恆等式比較係數與除法算式' },
        focus: { en: 'Comparing coefficients in P(x) = Q(x) and finding quotient + remainder.', zh: '比較恆等式同類項係數，以及運用除法算式求商式與餘式。' },
      },
      {
        tier: 5,
        title: { en: 'HKDSE Dual Conditions & Cubic Factorization', zh: 'HKDSE 雙條件聯立與三次完全分解' },
        focus: { en: 'Solving two unknowns from factor/remainder pairs; fully factoring cubics.', zh: '以兩個餘式／因式條件解聯立方程；完全因式分解三次多項式。' },
      },
    ],
    prerequisites: ['factorization_percent'],
    accentColor: '#B45309',
  },
  {
    id: 'variations',
    order: 6,
    codePrefix: 'VAR',
    title: {
      en: 'Variations',
      zh: '變分',
    },
    shortTitle: {
      en: 'Variations',
      zh: '變分',
    },
    subtitle: {
      en: 'Direct, inverse, joint, and partial variation models alongside proportional percentage change analysis.',
      zh: '正變、反變、聯變與部分變關係建模，以及變數百分變化分析。',
    },
    foundationTopics: [
      {
        en: 'Direct variation (y = kx, kx^2, k sqrt(x)) and inverse variation (y = k/x, k/x^2)',
        zh: '正變（含平方及平方根）與反變關係',
      },
      {
        en: 'Joint variation and percentage change effects across variables',
        zh: '聯變關係及變數同時作百分數增減時的整體百分變化',
      },
      {
        en: 'Partial variation with two distinct constants (y = k1 + k2 x, k1 x + k2 x^2)',
        zh: '含兩個獨立非零常數之部分變及其聯立方程求解',
      },
    ],
    excludedNonFoundation: [
      {
        en: 'Logarithmic linearization of non-linear variation and calculus rates of change (NF)',
        zh: '非線性對數線性化及微積分變化率（非基礎課題）',
      },
    ],
    tiers: [
      {
        tier: 1,
        title: { en: 'Direct Variation Foundations', zh: '基礎正變關係' },
        focus: { en: 'Setting y = kx, finding k, and calculating a new value of y.', zh: '設 y = kx，求變分常數 k 並計算新值。' },
      },
      {
        tier: 2,
        title: { en: 'Inverse, Square & Root Variations', zh: '反變、平方與平方根變分' },
        focus: { en: 'Modeling y = k/x, y = kx^2, and y = k sqrt(x) accurately.', zh: '正確建立反變、隨平方正變及隨平方根正變之公式。' },
      },
      {
        tier: 3,
        title: { en: 'Joint Variation Equations', zh: '聯變公式與求解' },
        focus: { en: 'Combining direct and inverse variables into a single joint model.', zh: '結合正變與反變變數建立單一聯變方程並求值。' },
      },
      {
        tier: 4,
        title: { en: 'Variation % Change & Linear Partial Variation', zh: '變分百分變化與一次部分變' },
        focus: { en: 'HKDSE Paper 2 % change ratios; y = k1 + k2 x simultaneous setup.', zh: 'HKDSE 卷二聯變百分變化計算；基礎部分變求 k1、k2。' },
      },
      {
        tier: 5,
        title: { en: 'HKDSE Paper 1 Partial Variation Synthesis', zh: 'HKDSE 卷一部分變實戰題' },
        focus: { en: 'Solving f(x) = k1 + k2 x^2 or k1 x + k2 x^2 and evaluating/solving target values.', zh: '由兩組數據建立二次部分變公式，再求特定函數值或反解 x。' },
      },
    ],
    prerequisites: ['indices_subject', 'functions_graphs'],
    accentColor: '#9A3412',
  },
  {
    id: 'coordinate_geometry',
    order: 7,
    codePrefix: 'COO',
    title: {
      en: 'Coordinate Geometry (Straight Lines)',
      zh: '直線坐標幾何',
    },
    shortTitle: {
      en: 'Straight Lines',
      zh: '直線坐標',
    },
    subtitle: {
      en: 'Distance, midpoint, slope, parallel/perpendicular lines, general form $Ax+By+C=0$, and straight-line graphs.',
      zh: '距離、中點、斜率、平行與垂直條件、直線一般式 $Ax+By+C=0$ 及圖像判讀。',
    },
    foundationTopics: [
      {
        en: 'Distance formula, midpoint formula, and slope between two points',
        zh: '兩點距離公式、中點公式及斜率計算',
      },
      {
        en: 'Parallel ($m_1 = m_2$) and perpendicular ($m_1 m_2 = -1$) straight lines',
        zh: '平行線（$m_1 = m_2$）與垂直線（$m_1 m_2 = -1$）斜率關係',
      },
      {
        en: 'General form $Ax+By+C=0$, intercepts, intersections, triangle area, and straight-line sign graphs',
        zh: '直線一般式、截距、交點坐標、坐標軸圍成三角形面積及圖像常數正負判別',
      },
    ],
    excludedNonFoundation: [
      {
        en: 'Equations of circles, loci, and 3D coordinates (NF)',
        zh: '圓的方程、軌跡及三維坐標（非基礎課題）',
      },
    ],
    tiers: [
      {
        tier: 1,
        title: { en: 'Slope, Midpoint & Distance Basics', zh: '斜率、中點與兩點距離' },
        focus: { en: 'Direct formula checks with clean integer and Pythagorean-triple coordinates.', zh: '準確套用斜率、中點與距離公式（配搭整數畢氏數組）。' },
      },
      {
        tier: 2,
        title: { en: 'General Form & Parallel / Perpendicular', zh: '一般式截距與平行／垂直條件' },
        focus: { en: 'Reading $-A/B$, $-C/A$, $-C/B$ from $Ax+By+C=0$ and solving $m_1 m_2 = -1$.', zh: '由 $Ax+By+C=0$ 讀出斜率與截距，及利用 $m_1 m_2 = -1$ 求未知數。' },
      },
      {
        tier: 3,
        title: { en: 'Line Equations & Graph Sign Analysis', zh: '求直線方程與圖像常數正負' },
        focus: { en: 'Point-slope form to general form and HKDSE straight-line sign graphs.', zh: '點斜式化一般式及 HKDSE 卷二直線圖像常數正負判斷。' },
      },
      {
        tier: 4,
        title: { en: 'Intersections & Axis Triangle Areas', zh: '兩線交點與坐標軸三角形面積' },
        focus: { en: 'Solving two-line intersections and finding areas bounded by lines and axes.', zh: '聯立求兩直線交點及求直線與坐標軸圍成的三角形面積。' },
      },
      {
        tier: 5,
        title: { en: 'HKDSE Paper 2 Straight-Line Synthesis', zh: 'HKDSE 卷二直線綜合與 I/II/III' },
        focus: { en: 'Two-line graphical I, II, III comparisons and perpendicular bisector equations.', zh: '雙直線圖像 I、II、III 判斷題及垂直平分線方程。' },
      },
    ],
    prerequisites: ['indices_subject', 'functions_graphs'],
    accentColor: '#0369A1',
  },
  {
    id: 'inequalities',
    order: 8,
    codePrefix: 'INQ',
    title: {
      en: 'Linear Inequalities (One Unknown)',
      zh: '一元一次不等式',
    },
    shortTitle: {
      en: 'Inequalities',
      zh: '不等式',
    },
    subtitle: {
      en: 'Single & fractional linear inequalities, negative-division flips, compound AND/OR logic, and integer solutions.',
      zh: '單一與分數線性不等式、負數乘除變號、複合「及／或」不等式與整數解計數。',
    },
    foundationTopics: [
      {
        en: 'Solving linear inequalities with negative sign flips and graphical number-line representation',
        zh: '解一元一次不等式（含乘除負數反轉不等號）及數線圖像表示',
      },
      {
        en: 'Compound linear inequalities connected by "and" or "or" (HKDSE Paper 2 core)',
        zh: '以「及」或「或」連接的複合一元一次不等式（HKDSE 卷二必考）',
      },
      {
        en: 'Greatest/least integer solutions, counting integer solutions, and EMI wording ("at most", "at least")',
        zh: '最大／最小整數解、整數解個數計算及應用題字眼（「不多於」、「不少於」）',
      },
    ],
    excludedNonFoundation: [
      {
        en: 'Quadratic inequalities and 2D linear programming / feasible regions (NF)',
        zh: '二次不等式及二維線性規劃（非基礎課題）',
      },
    ],
    tiers: [
      {
        tier: 1,
        title: { en: 'Sign Flips & Number Line Reading', zh: '負數變號與數線判讀' },
        focus: { en: 'Dividing by negative coefficients and reading open vs. closed dots on number lines.', zh: '乘除負數反轉不等號及辨識數線上空心點／實心點。' },
      },
      {
        tier: 2,
        title: { en: 'Brackets & Fractional Inequalities', zh: '括號與分數線性不等式' },
        focus: { en: 'Clearing denominators safely and expanding negative brackets without sign slips.', zh: '通分去分母並正確展開負括號求解。' },
      },
      {
        tier: 3,
        title: { en: 'Compound "AND" & Extremum Integers', zh: '複合「及」不等式與極值整數' },
        focus: { en: 'Bounded intervals $a < px+q \\le b$ and greatest/least integer checks.', zh: '雙邊不等式及求滿足條件之最大／最小整數。' },
      },
      {
        tier: 4,
        title: { en: 'Compound "OR" & Integer Counting', zh: '複合「或」不等式與整數解個數' },
        focus: { en: 'Union logic for "or" inequalities and counting integers in half-open ranges.', zh: '「或」不等式併集合併及計算區間內整數個數。' },
      },
      {
        tier: 5,
        title: { en: 'HKDSE Paper 2 AND/OR Traps & Word Problems', zh: 'HKDSE 卷二複合陷阱與應用題' },
        focus: { en: 'Overlapping AND/OR absorption traps and EMI budget/constraint problems.', zh: '同向複合不等式「及／或」吸收陷阱及英文應用題。' },
      },
    ],
    prerequisites: ['indices_subject'],
    accentColor: '#7C3AED',
  },
];

export const SYLLABUS_NODE_MAP: Record<SkillNodeId, SyllabusNode> = SYLLABUS_NODES.reduce(
  (acc, node) => {
    acc[node.id] = node;
    return acc;
  },
  {} as Record<SkillNodeId, SyllabusNode>
);
