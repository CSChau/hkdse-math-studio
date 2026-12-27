import type { MistakeCode, MistakeDefinition, SkillNodeId } from '../types';

/**
 * 30-Code Bilingual Mistake Taxonomy (5 concrete HKDSE Foundation error codes per node).
 * Each code powers MC distractor mapping, short-input diagnostics, Mistake Clinic analytics,
 * and progressive Socratic tutor prompts.
 */
export const MISTAKE_TAXONOMY: MistakeDefinition[] = [
  // ── Node 1: Laws of Indices & Change of Subject (IND-01 .. IND-05) ──────────
  {
    code: 'IND-01',
    nodeId: 'indices_subject',
    enLabel: 'Index Addition vs. Multiplication Slip',
    zhLabel: '指數相加與相乘混淆',
    enDescription: 'Adding exponents when raising a power to a power, or multiplying exponents when multiplying same-base terms.',
    zhDescription: '計算冪的次方時誤將指數相加，或同底數相乘時誤將指數相乘。',
    socraticPrompt: {
      en: 'Pause and compare $a^m \\cdot a^n = a^{m+n}$ with $(a^m)^n = a^{mn}$. Which operation sits between the bases here?',
      zh: '先停一停，比較 $a^m \\cdot a^n = a^{m+n}$ 與 $(a^m)^n = a^{mn}$：這裡的底數是相乘還是再取次方？',
    },
    remediationTip: {
      en: 'Test with small numbers like $(x^2)^3 = x^2 \\cdot x^2 \\cdot x^2 = x^6$ whenever you feel unsure.',
      zh: '不確定時可用小數字驗算：$(x^2)^3 = x^2 \\cdot x^2 \\cdot x^2 = x^6$。',
    },
    examplePitfallLatex: '(x^3)^2 \\neq x^{3+2}',
  },
  {
    code: 'IND-02',
    nodeId: 'indices_subject',
    enLabel: 'Negative Index Sign / Reciprocal Error',
    zhLabel: '負指數符號或倒數錯誤',
    enDescription: 'Treating a negative exponent as a negative sign in front, inverting wrongly, or leaving negative indices unsimplified.',
    zhDescription: '把負指數誤當作負號、分子分母移位出錯，或最終答案仍保留負指數。',
    socraticPrompt: {
      en: 'Remember that $a^{-n} = \\frac{1}{a^n}$, not $-a^n$. Does every variable in your final fraction now carry a positive index?',
      zh: '記住 $a^{-n} = \\frac{1}{a^n}$，而不是 $-a^n$。檢查你的最終答案是否所有指數都已化為正指數？',
    },
    remediationTip: {
      en: 'A negative index flips a factor across the fraction bar without changing its sign.',
      zh: '負指數只會將該因式移過分數線變成倒數，不會令數值變成負數。',
    },
    examplePitfallLatex: 'x^{-2} = \\frac{1}{x^2} \\neq -x^2',
  },
  {
    code: 'IND-03',
    nodeId: 'indices_subject',
    enLabel: 'Coefficient Power Omission',
    zhLabel: '忽略係數的次方運算',
    enDescription: 'Applying an outer exponent to the variable while forgetting to raise the numerical coefficient inside the bracket.',
    zhDescription: '展開括號外次方時只對未知數取次方，卻忘記把括號內的數字係數一同取次方。',
    socraticPrompt: {
      en: 'Look inside the bracket $(k x^m)^n = k^n x^{mn}$. Did the numerical coefficient also receive the outer power?',
      zh: '留意括號公式 $(k x^m)^n = k^n x^{mn}$：括號內的數字係數有沒有一併取括號外的次方？',
    },
    remediationTip: {
      en: 'Split numeric bases from variables first: write $(2a^3)^2 = 2^2 \\cdot (a^3)^2$.',
      zh: '先把數字與字母分開寫：例如 $(2a^3)^2 = 2^2 \\cdot (a^3)^2$，能大幅減少漏算。',
    },
    examplePitfallLatex: '(2a^3)^2 = 4a^6 \\neq 2a^6',
  },
  {
    code: 'IND-04',
    nodeId: 'indices_subject',
    enLabel: 'Transposition Sign Error',
    zhLabel: '移項變號失誤',
    enDescription: 'Moving an additive term across the equals sign without flipping its sign, or distributing a minus sign unevenly.',
    zhDescription: '將加減項移過等號時忘記改變正負號，或展開負括號時漏變內項符號。',
    socraticPrompt: {
      en: 'Check each term that crossed the "$=$" sign. If you add or subtract it from both sides, what sign should it carry on the new side?',
      zh: '逐項檢查跨過「$=$」號的項目：若兩邊同時加減該項，移項後應是正號還是負號？',
    },
    remediationTip: {
      en: 'Check your rearranged formula by plugging in simple test numbers for the variables.',
      zh: '完成主項變換後，代入一組簡單數字檢驗原式與新式是否一致。',
    },
    examplePitfallLatex: 'ax + b = c \\Rightarrow ax = c - b',
  },
  {
    code: 'IND-05',
    nodeId: 'indices_subject',
    enLabel: 'Subject Not Isolated / Factoring Slip',
    zhLabel: '未完全隔離主項或提取公因式失誤',
    enDescription: 'Leaving the requested subject variable on both sides of the equation, or failing to factor it out before dividing.',
    zhDescription: '目標主項仍同時出現於等式兩邊，或未先提取目標主項作公因式便直接相除。',
    socraticPrompt: {
      en: 'Collect every term containing the target subject on one side first. Once grouped, can you factor the subject out as a common factor?',
      zh: '先把所有含有目標主項的項歸到同一邊，再嘗試提取目標主項作公因式，看看括號內剩下甚麼？',
    },
    remediationTip: {
      en: 'When the subject appears twice (e.g. $ax - cx = d$), rewrite as $x(a - c) = d$ before dividing.',
      zh: '當主項出現兩次（如 $ax - cx = d$），必須先寫成 $x(a - c) = d$ 才除以 $(a - c)$。',
    },
    examplePitfallLatex: 'ax - cx = d \\Rightarrow x = \\frac{d}{a - c}',
  },

  // ── Node 2: Factorization & Percentages (FAC-01 .. FAC-05) ──────────────────
  {
    code: 'FAC-01',
    nodeId: 'factorization_percent',
    enLabel: 'Incomplete Factorization',
    zhLabel: '因式分解未完全',
    enDescription: 'Stopping after extracting a partial factor while a common numerical/variable factor or difference of squares still remains.',
    zhDescription: '只完成了第一步分解，括號內仍遺留公因式或可再分解的平方差／二次式。',
    socraticPrompt: {
      en: 'Inspect each factor inside your parentheses. Is there still a common factor or a hidden $a^2 - b^2$ pattern you can factor further?',
      zh: '檢查每個括號內的因式：裡面是否還有公因式，或暗藏可繼續分解的 $a^2 - b^2$ 結構？',
    },
    remediationTip: {
      en: 'Always follow the HKDSE checklist: (1) Common factor first -> (2) Identities/Cross-method -> (3) Re-check every bracket.',
      zh: '緊記 HKDSE 因式分解三步曲：一提取公因式、二用恆等式／十字相乘法、三覆檢每個括號。',
    },
    examplePitfallLatex: '2x^2 - 18 = 2(x - 3)(x + 3) \\neq 2(x^2 - 9)',
  },
  {
    code: 'FAC-02',
    nodeId: 'factorization_percent',
    enLabel: 'Middle Term / Cross-Method Sign Slip',
    zhLabel: '十字相乘法中項或符號錯誤',
    enDescription: 'Choosing factor pairs whose product matches the constant term but whose cross-sum gives the wrong middle coefficient or sign.',
    zhDescription: '十字相乘所選因數之積正確，但交叉相加後的中項係數或正負號與原式不符。',
    socraticPrompt: {
      en: 'Multiply out just the outer and inner terms of your brackets. Do they sum to the exact middle term (including its sign)?',
      zh: '把你寫出的兩個括號作交叉相乘並相加，所得的中項係數及正負號是否與原題完全吻合？',
    },
    remediationTip: {
      en: 'If the constant term is positive, both signs match the middle term; if negative, the larger cross-product takes the middle term sign.',
      zh: '常數項為正時兩括號同號；常數項為負時異號，且較大交叉積跟隨中項符號。',
    },
    examplePitfallLatex: 'x^2 - 5x + 6 = (x - 2)(x - 3)',
  },
  {
    code: 'FAC-03',
    nodeId: 'factorization_percent',
    enLabel: 'Grouping / Identity Misapplication',
    zhLabel: '併項法符號或恆等式誤用',
    enDescription: 'Misapplying $a^2 - b^2$ to $a^2 + b^2$, dropping $2ab$ from $(a \\pm b)^2$, or missing a sign flip when grouping negative terms.',
    zhDescription: '誤將 $a^2 + b^2$ 套用平方差、漏掉完全平方中項 $2ab$，或抽負號併項時括號內未變號。',
    socraticPrompt: {
      en: 'When grouping terms with a minus sign in front of a bracket, check what happens to the second term inside. Does expanding recover the original expression?',
      zh: '當在括號前抽出負號併項，或套用 $a^2 - b^2$ 時，試試展開你的結果看能否還原原式？',
    },
    remediationTip: {
      en: 'For 4-term HKDSE questions, look for a 2+2 common factor split or a 3+1 perfect square minus square split.',
      zh: '四項式因式分解常見兩大併項法：「二二併項提取公因式」或「三一併項配完全平方差」。',
    },
    examplePitfallLatex: 'a^2 - 2ab + b^2 - c^2 = (a - b - c)(a - b + c)',
  },
  {
    code: 'FAC-04',
    nodeId: 'factorization_percent',
    enLabel: 'Percentage Base Confusion',
    zhLabel: '百分率基數混淆',
    enDescription: 'Using the new value or selling price as the denominator instead of the original value/cost price, or reversing percentage changes linearly.',
    zhDescription: '錯把新數值或售價當作百分率基數（分母），或以為先加 $p\\%$ 再減 $p\\%$ 會回到原值。',
    socraticPrompt: {
      en: 'Which quantity is the 100% base here: the original value / cost price, or the new value / selling price? Write the equation $New = Original \\times (1 \\pm r\\%)$ first.',
      zh: '先確認哪個量才是 $100\\%$ 基數（原值／成本，還是新值／售價）？試寫出「新值 $=$ 原值 $\\times (1 \\pm r\\%)$」。',
    },
    remediationTip: {
      en: 'Profit/loss % is always based on Cost Price; Discount % is always based on Marked Price.',
      zh: '盈利／虧蝕百分率必以「成本」作分母；折扣百分率必以「標價」作分母。',
    },
    examplePitfallLatex: '\\text{Cost} = \\frac{\\text{Selling Price}}{1 + r\\%}',
  },
  {
    code: 'FAC-05',
    nodeId: 'factorization_percent',
    enLabel: 'Compound Interest / Discount Chain Error',
    zhLabel: '複利息或標價折扣連鎖錯誤',
    enDescription: 'Computing simple interest $P(1 + rn)$ instead of compound interest $P(1 + r)^n$, or mixing marked price and cost price.',
    zhDescription: '錯把複利息用單利息公式計算，或在標價、折扣與成本之間鏈式換算時出錯。',
    socraticPrompt: {
      en: 'Is interest compounded each period using $(1 + r)^n$, and did you check the interest rate per compounding period and total number of periods?',
      zh: '題目是按期計算複利息 $(1 + r)^n$ 還是單利息？此外，每期利率與總期數是否已按計息週期調整？',
    },
    remediationTip: {
      en: 'Draw a 3-box chain: Cost Price -> Selling Price <- Marked Price, and keep each multiplier attached to its arrow.',
      zh: '遇到買賣題可畫出「成本 $\\to$ 售價 $\\leftarrow$ 標價」關係圖，如遇非整數金額亦緊記按題意準確至三位有效數字或最接近的元。',
    },
    examplePitfallLatex: 'A = P\\left(1 + \\frac{r}{k}\\right)^{nk}',
  },

  // ── Node 3: Quadratic Equations (QUD-01 .. QUD-05) ──────────────────────────
  {
    code: 'QUD-01',
    nodeId: 'quadratic_equations',
    enLabel: 'Missing Negative or Zero Root',
    zhLabel: '漏掉負根或零根',
    enDescription: 'Taking only the positive square root of $x^2 = k$, or dividing both sides by $x$ in $x^2 = ax$ and losing $x = 0$.',
    zhDescription: '解 $x^2 = k$ 時只取正平方根，或在 $x^2 = ax$ 兩邊同除 $x$ 而漏掉 $x = 0$。',
    socraticPrompt: {
      en: 'A quadratic equation can have two distinct real roots. Check whether a negative value or $x = 0$ also satisfies the original equation.',
      zh: '一元二次方程通常有兩個解。試代回原方程，檢查是否漏了負數根或 $x = 0$？',
    },
    remediationTip: {
      en: 'Never divide by $x$; move everything to one side and factor: $x^2 - ax = 0 \\Rightarrow x(x - a) = 0$.',
      zh: '切勿在方程兩邊直接除以未知數 $x$，應移項提取公因式：$x(x - a) = 0$。',
    },
    examplePitfallLatex: 'x^2 = 9 \\Rightarrow x = 3 \\text{ or } -3',
  },
  {
    code: 'QUD-02',
    nodeId: 'quadratic_equations',
    enLabel: 'Zero-Product Rule Sign Inversion',
    zhLabel: '因式積為零性質符號反轉',
    enDescription: 'Reading the root of $(x - r) = 0$ as $x = -r$ instead of $x = r$ (or vice versa).',
    zhDescription: '從因式 $(x - r) = 0$ 讀出根時正負號反轉，誤寫成 $x = -r$。',
    socraticPrompt: {
      en: 'Substitute your root back into each linear factor $(ax + b)$. Which value of $x$ actually makes that bracket equal to $0$?',
      zh: '把你的解代回括號 $(ax + b)$ 中：哪個 $x$ 值才能令括號真正等於 $0$？',
    },
    remediationTip: {
      en: 'Explicitly write out $ax + b = 0 \\Rightarrow x = -\\frac{b}{a}$ for each bracket to eliminate sign flips.',
      zh: '把每個括號單獨寫成 $ax + b = 0 \\Rightarrow x = -\\frac{b}{a}$，能避免心算反號。',
    },
    examplePitfallLatex: '(x - 4)(x + 1) = 0 \\Rightarrow x = 4 \\text{ or } -1',
  },
  {
    code: 'QUD-03',
    nodeId: 'quadratic_equations',
    enLabel: 'Non-Zero RHS Factoring Trap',
    zhLabel: '右方未化為零便直接求解',
    enDescription: 'Setting each factor equal to a non-zero right-hand side $k$ instead of expanding and rearranging to $= 0$ first.',
    zhDescription: '面對 $(x - a)(x - b) = k$（$k \\neq 0$）時誤將括號直接等於 $k$，未先展開移項令右方為 $0$。',
    socraticPrompt: {
      en: 'The zero-product property ONLY works when the product equals $0$. Have you expanded the left side and moved the constant over so the RHS is $0$?',
      zh: '「若 $ab = 0$，則 $a = 0$ 或 $b = 0$」只在右方等於 $0$ 時才成立！你是否已先展開左方並移項，使方程右方等於 $0$？',
    },
    remediationTip: {
      en: 'If the RHS is not $0$, expand -> collect all terms on LHS -> set RHS $= 0$ -> re-factor.',
      zh: '只要等號右方不是 $0$，必先全部展開、移項令右方為 $0$，然後再重新因式分解。',
    },
    examplePitfallLatex: 'x(x + 3) = 10 \\Rightarrow x^2 + 3x - 10 = 0',
  },
  {
    code: 'QUD-04',
    nodeId: 'quadratic_equations',
    enLabel: 'Common Factor Cancellation Root Loss',
    zhLabel: '兩邊同除公因式導致漏根',
    enDescription: 'Canceling a variable factor like $(x - a)$ from both sides of $(x - a)^2 = k(x - a)$, losing the root $x = a$.',
    zhDescription: '在 $(x - a)^2 = k(x - a)$ 兩邊直接消去 $(x - a)$，導致遺失 $x = a$ 這個解。',
    socraticPrompt: {
      en: 'Wait—could the common factor $(x - a)$ itself be equal to $0$? Try moving all terms to one side and factoring $(x - a)$ out instead of dividing.',
      zh: '想一想：你消去的那個因式 $(x - a)$ 會不會本身就是 $0$？試改為全部移到左邊並提取公因式。',
    },
    remediationTip: {
      en: 'Rewrite $(x - a)^2 - k(x - a) = 0 \\Rightarrow (x - a)(x - a - k) = 0$ so both roots are preserved.',
      zh: '改寫為 $(x - a)[(x - a) - k] = 0$，就能一次穩穩找出全部兩個根。',
    },
    examplePitfallLatex: '(x - 3)^2 = 4(x - 3) \\Rightarrow x = 3 \\text{ or } 7',
  },
  {
    code: 'QUD-05',
    nodeId: 'quadratic_equations',
    enLabel: 'Contextual Domain Rejection Missed',
    zhLabel: '應用題忽略合理範圍檢驗',
    enDescription: 'Keeping a negative length/quantity or mis-translating the geometric/word relationship into a quadratic equation.',
    zhDescription: '在幾何或文字應用題中保留了不合理的負長度／負數解，或列方程時條件表達有誤。',
    socraticPrompt: {
      en: 'Re-read what $x$ represents physically (e.g. a side length or positive integer). Should any algebraic root be rejected?',
      zh: '重讀題目中 $x$ 代表的實際意義（如邊長、人數或正整數），其中一個代數解是否應該捨去？',
    },
    remediationTip: {
      en: 'In HKDSE word problems, always check $x > 0$ (and any width/border constraint) before writing the final answer.',
      zh: 'HKDSE 應用題得出兩個根後，緊記逐一檢驗正負及邊界限制，並註明「（捨去）」。',
    },
    examplePitfallLatex: 'x(x + 2) = 24, \\; x > 0 \\Rightarrow x = 4',
  },

  // ── Node 4: Functions & Graphs (FUN-01 .. FUN-05) ───────────────────────────
  {
    code: 'FUN-01',
    nodeId: 'functions_graphs',
    enLabel: 'Negative Substitution Bracket Error',
    zhLabel: '代入負數漏加括號',
    enDescription: 'Evaluating $x^2$ at $x = -a$ as $-a^2$ instead of $(-a)^2 = a^2$, or missing minus-times-minus in $bx$.',
    zhDescription: '代入負數計算 $x^2$ 時漏加括號，把 $(-a)^2$ 誤算作 $-a^2$，或負負得正出錯。',
    socraticPrompt: {
      en: 'Wrap the negative input in parentheses before squaring: $(-a)^2$ is positive! Re-evaluate the squared term and linear term separately.',
      zh: '代入負數前先加上括號：$(-a)^2$ 應為正數！試分開重算二次項與一次項。',
    },
    remediationTip: {
      en: 'Replace every $x$ with empty brackets $(\\;)$ first, then drop the negative number inside.',
      zh: '代值時先將每個 $x$ 改寫成空括號 $(\\;)$，再把負數放進去運算。',
    },
    examplePitfallLatex: 'f(-3) = (-3)^2 = 9 \\neq -9',
  },
  {
    code: 'FUN-02',
    nodeId: 'functions_graphs',
    enLabel: 'Vertex Coordinate Sign Reversal',
    zhLabel: '頂點坐標符號反轉',
    enDescription: 'Reading the vertex of $y = a(x - h)^2 + k$ as $(-h, k)$ or $(h, -k)$ instead of $(h, k)$.',
    zhDescription: '從頂點式 $y = a(x - h)^2 + k$ 讀取頂點時，錯把 $x$ 坐標或 $y$ 坐標正負號反轉。',
    socraticPrompt: {
      en: 'For $y = a(x - h)^2 + k$, what value of $x$ makes the squared bracket $(x - h)^2$ equal to $0$? And what is $y$ at that $x$?',
      zh: '觀察 $y = a(x - h)^2 + k$：哪個 $x$ 值會令平方括號 $(x - h)^2$ 等於 $0$？代入後 $y$ 又是多少？',
    },
    remediationTip: {
      en: 'Inside the bracket flips sign to zero it out; the outer constant $+k$ keeps its exact sign.',
      zh: '口訣：「括號內看零點（反號），括號外照直抄（同號）」。',
    },
    examplePitfallLatex: 'y = 2(x - 3)^2 - 5 \\Rightarrow \\text{Vertex } (3, -5)',
  },
  {
    code: 'FUN-03',
    nodeId: 'functions_graphs',
    enLabel: 'Intercept Axes Confusion',
    zhLabel: 'x 截距與 y 截距混淆',
    enDescription: 'Setting $x = 0$ to find the $x$-intercept (instead of $y = 0$), or reading the slope as the $y$-intercept.',
    zhDescription: '求 $x$ 截距時錯代 $x = 0$（應代 $y = 0$），或將斜率與 $y$ 截距混淆。',
    socraticPrompt: {
      en: 'On the $x$-axis, which coordinate is always $0$? On the $y$-axis, which coordinate is $0$?',
      zh: '想一想：位於 $x$ 軸上的點，哪一個坐標必然是 $0$？位於 $y$ 軸上的點呢？',
    },
    remediationTip: {
      en: 'Remember the swap: $x$-intercept sets $y = 0$; $y$-intercept sets $x = 0$.',
      zh: '緊記「求誰截距，代另一坐標為零」：求 $x$ 截距代 $y=0$；求 $y$ 截距代 $x=0$。',
    },
    examplePitfallLatex: 'y\\text{-int}: x=0; \\quad x\\text{-int}: y=0',
  },
  {
    code: 'FUN-04',
    nodeId: 'functions_graphs',
    enLabel: 'Opening Direction / Extremum Confusion',
    zhLabel: '開口方向與極值混淆',
    enDescription: 'Confusing maximum vs. minimum value based on the sign of $a$, or reporting the $x$-value instead of the $y$-value as the extremum.',
    zhDescription: '根據 $a$ 的正負判斷極大／極小值相反，或誤將對稱軸 $x$ 值當作極值（應為 $y$ 值）。',
    socraticPrompt: {
      en: 'Check the sign of $a$ in $y = a(x-h)^2 + k$. When $a < 0$, the parabola opens downward—does it have a highest peak (maximum) or lowest valley (minimum), and is that value an $x$ or $y$ coordinate?',
      zh: '看看 $a$ 的正負號：當 $a < 0$ 時開口向下，頂點是最高點（極大值）還是最低點（極小值）？極值指的是 $x$ 還是 $y$？',
    },
    remediationTip: {
      en: '$a > 0$ smiles (minimum $y = k$); $a < 0$ frowns (maximum $y = k$). Extremum is always the $y$-coordinate!',
      zh: '$a > 0$ 開口向上有極小值，$a < 0$ 開口向下有極大值；極值永遠指頂點的 $y$ 坐標。',
    },
    examplePitfallLatex: 'a < 0 \\Rightarrow \\text{Max } y = k \\text{ at } x = h',
  },
  {
    code: 'FUN-05',
    nodeId: 'functions_graphs',
    enLabel: 'Function Expression Substitution Slip',
    zhLabel: '函數代數代換失誤',
    enDescription: 'Assuming $f(2x) = 2f(x)$ or $f(a + 1) = f(a) + 1$ instead of substituting the whole expression into every $x$.',
    zhDescription: '誤以為 $f(2x) = 2f(x)$ 或 $f(a + 1) = f(a) + 1$，未把整個代換式代入所有 $x$ 再展開。',
    socraticPrompt: {
      en: 'In $f(\\text{input})$, the entire expression inside the parentheses must replace every single $x$ in the rule. Did you expand $(a+1)^2$ completely?',
      zh: '計算 $f(\\text{代換式})$ 時，括號內的整個式子必須取代原函數中的每一個 $x$。檢查平方或乘積是否已完整展開？',
    },
    remediationTip: {
      en: 'Write $f(\\square) = \\dots$ with boxes first, then fill every box with the input expression before simplifying.',
      zh: '先把 $f(x)$ 寫成帶方格的模板 $f(\\square)$，將整段輸入填進每個方格後再化簡。',
    },
    examplePitfallLatex: 'f(a+1) \\neq f(a) + 1',
  },

  // ── Node 5: Polynomials (PLY-01 .. PLY-05) ──────────────────────────────────
  {
    code: 'PLY-01',
    nodeId: 'polynomials',
    enLabel: 'Remainder Theorem Sign Inversion',
    zhLabel: '餘式定理代入符號反轉',
    enDescription: 'Evaluating $f(-c)$ instead of $f(c)$ when dividing by $(x - c)$, or $f(c)$ instead of $f(-c)$ when dividing by $(x + c)$.',
    zhDescription: '除以 $(x - c)$ 時誤代 $f(-c)$，或除以 $(x + c)$ 時誤代 $f(c)$。',
    socraticPrompt: {
      en: 'Set the divisor equal to $0$ first to find the exact test value of $x$. What value makes the divisor vanish?',
      zh: '先把除式設為 $0$ 求出對應的 $x$ 值：哪個 $x$ 才令除式等於 $0$？',
    },
    remediationTip: {
      en: 'Always write a quick line: "Divisor $= 0 \\Rightarrow x = \\dots$" before substituting into $f(x)$.',
      zh: '動手前先寫一行：「令除式 $= 0 \\Rightarrow x = \\dots$」，再代入 $f(x)$。',
    },
    examplePitfallLatex: 'f(x) \\div (x - c) \\Rightarrow R = f(c)',
  },
  {
    code: 'PLY-02',
    nodeId: 'polynomials',
    enLabel: 'Leading Coefficient Fraction Slip in (ax - b)',
    zhLabel: '忽略除式首項係數 a',
    enDescription: 'When dividing by $(ax - b)$, evaluating $f(b)$ or $f(b/a)$ with wrong sign/fraction instead of solving $ax - b = 0$.',
    zhDescription: '除以 $(ax - b)$ 時忘記除以首項係數 $a$，誤代 $f(b)$ 而非 $f\\left(\\frac{b}{a}\\right)$。',
    socraticPrompt: {
      en: 'Solve $ax - b = 0$ carefully for $x$. Notice there is a coefficient $a$ in front of $x$—what fraction must you substitute into $f(x)$?',
      zh: '仔細解方程 $ax - b = 0$：$x$ 前面有係數 $a$，代入 $f(x)$ 的分數值應該是甚麼？',
    },
    remediationTip: {
      en: 'For $(2x - 1)$, $2x - 1 = 0 \\Rightarrow x = \\frac{1}{2}$, so the remainder is $f\\left(\\frac{1}{2}\\right)$.',
      zh: '例如除式為 $(2x - 1)$，應令 $2x - 1 = 0 \\Rightarrow x = \\frac{1}{2}$，餘數為 $f\\left(\\frac{1}{2}\\right)$。',
    },
    examplePitfallLatex: 'f(x) \\div (ax - b) \\Rightarrow R = f\\!\\left(\\frac{b}{a}\\right)',
  },
  {
    code: 'PLY-03',
    nodeId: 'polynomials',
    enLabel: 'Missing Term / Sign Error in Expansion or Division',
    zhLabel: '展開或長除法漏項／符號錯誤',
    enDescription: 'Missing a cross-product pair during expansion, dropping a $0x^k$ placeholder in division, or mis-subtracting negative terms.',
    zhDescription: '多項式展開時漏乘交叉項，或長除法未補零項 $0x^k$ 及相減負數時符號出錯。',
    socraticPrompt: {
      en: 'Check each power of $x$ in descending order ($x^3, x^2, x, \\text{const}$). Did you include any $0x^k$ missing terms and subtract negatives cleanly?',
      zh: '按 $x$ 的降冪逐項核對（$x^3, x^2, x,$ 常數項）：有沒有漏補 $0x^k$ 佔位，或減負數時忘記變正？',
    },
    remediationTip: {
      en: 'When finding just one coefficient (e.g. $x^2$), pair only the terms whose exponents add to $2$ to stay fast and accurate.',
      zh: '只求單一項係數（如 $x^2$ 項）時，只配對次數之和為 $2$ 的相乘組合即可，既快又準。',
    },
    examplePitfallLatex: '(2x - 3)(x^2 + 4x) \\text{ coeff of } x^2: 2(4) + (-3)(1)',
  },
  {
    code: 'PLY-04',
    nodeId: 'polynomials',
    enLabel: 'Coefficient Comparison Mismatch',
    zhLabel: '恆等式比較係數對應錯誤',
    enDescription: 'Equating coefficients of mismatched powers in an identity $P(x) \\equiv Q(x)$, or forgetting the constant term when expanding.',
    zhDescription: '在多項式恆等式 $P(x) \\equiv Q(x)$ 中錯把不同次數項的係數畫上等號，或漏計餘數常數項。',
    socraticPrompt: {
      en: 'Expand the right-hand side completely and group like powers of $x$ first. Now compare the coefficient of $x^2$, then $x$, then the constant term one by one.',
      zh: '先把右方完全展開並按 $x$ 的同類項歸類，再依次比較 $x^2$ 係數、$x$ 係數及常數項。',
    },
    remediationTip: {
      en: 'You can also substitute clever values of $x$ (like $x = 0$ or a root of a bracket) to verify your constants instantly.',
      zh: '恆等式對任意 $x$ 皆成立，可用 $x = 0$ 或令括號為零的值快速覆核答案。',
    },
    examplePitfallLatex: 'Ax^2 + Bx + C \\equiv px^2 + qx + r \\Rightarrow A=p, B=q, C=r',
  },
  {
    code: 'PLY-05',
    nodeId: 'polynomials',
    enLabel: 'Incomplete Cubic Factorization / Factor Check',
    zhLabel: '三次多項式因式分解未完全',
    enDescription: 'Dividing out one linear factor $(x - r)$ but leaving the quadratic quotient unfactorized when it still splits cleanly.',
    zhDescription: '利用因式定理提取一個一次因式後，未繼續把剩下的二次商式完全因式分解。',
    socraticPrompt: {
      en: 'You found one linear factor $(x - r)$ and a quadratic quotient. Can that quadratic quotient be factorized further into two linear brackets?',
      zh: '你已找到一次因式及二次商式——再檢查一下，那個二次商式還能不能繼續用十字相乘法分解？',
    },
    remediationTip: {
      en: 'HKDSE "factorize completely" cubic questions almost always split into 3 linear factors or a repeated linear factor.',
      zh: 'HKDSE「因式分解」三次多項式題目，得出二次商式後務必再試一次十字相乘法！',
    },
    examplePitfallLatex: 'f(x) = (x - r)(ax + b)(cx + d)',
  },

  // ── Node 6: Variations (VAR-01 .. VAR-05) ───────────────────────────────────
  {
    code: 'VAR-01',
    nodeId: 'variations',
    enLabel: 'Direct vs. Inverse Variation Confusion',
    zhLabel: '正變與反變混淆',
    enDescription: 'Placing an inversely varying variable in the numerator instead of the denominator (or placing a direct variable in the denominator).',
    zhDescription: '把反變變數誤放在分子，或把正變變數誤放在分母位置。',
    socraticPrompt: {
      en: 'Re-read the wording: "varies directly" puts the variable in the numerator ($\\times$), while "varies inversely" puts it in the denominator ($\\div$). Check each variable placement.',
      zh: '重讀題目字眼：「正變」變數放分子（相乘），「反變」變數放分母（相除）。檢查每個變數放對位置了嗎？',
    },
    remediationTip: {
      en: 'Sanity check: in inverse variation, when $x$ gets bigger, $y$ must get smaller!',
      zh: '快速直覺檢驗：反變時若 $x$ 變大，$y$ 應該變小；若你算出的 $y$ 反而變大就要檢查公式！',
    },
    examplePitfallLatex: 'y \\propto \\frac{1}{x} \\Rightarrow y = \\frac{k}{x} \\neq kx',
  },
  {
    code: 'VAR-02',
    nodeId: 'variations',
    enLabel: 'Power / Root Variation Omitted',
    zhLabel: '忽略平方或平方根變分關係',
    enDescription: 'Forgetting to square $x$ when $y$ varies as $x^2$, or forgetting $\\sqrt{x}$ when $y$ varies as the square root of $x$.',
    zhDescription: '題目指明隨 $x^2$ 或 $\\sqrt{x}$ 正變／反變時，列式或代入數值卻忘記取平方或平方根。',
    socraticPrompt: {
      en: 'Look closely at the exact phrase in the problem: does $y$ vary as $x$, as $x^2$, or as $\\sqrt{x}$? Check whether that power/root was applied to both the initial and new values.',
      zh: '細看題目字眼：$y$ 是隨 $x$、$x^2$ 還是 $\\sqrt{x}$ 變分？代入原值和新值時有沒有都加上平方或平方根？',
    },
    remediationTip: {
      en: 'Underline words like "square" (平方), "cube" (立方), and "square root" (平方根) before writing the variation equation.',
      zh: '列式前先圈起「平方」、「平方根」等關鍵字，避免直接當成一次正變計算。',
    },
    examplePitfallLatex: 'y = kx^2 \\;\\text{ or }\\; y = k\\sqrt{x}',
  },
  {
    code: 'VAR-03',
    nodeId: 'variations',
    enLabel: 'Variation Constant k Omitted or Miscomputed',
    zhLabel: '忽略變分常數 k 或求值錯誤',
    enDescription: 'Assuming $k = 1$, swapping multiplication/division when solving for $k$, or forgetting to substitute $k$ back into the model.',
    zhDescription: '漏寫非零常數 $k$、解 $k$ 時乘除顛倒，或算完 $k$ 後忘記代回原式求新值。',
    socraticPrompt: {
      en: 'Write down your explicit value of the non-zero constant $k$ from the first given pair. Does substituting that $k$ reproduce the initial data pair?',
      zh: '寫出你從第一組條件求得的變分常數 $k$：把它代回公式，能還原第一組數據嗎？',
    },
    remediationTip: {
      en: 'Follow 3 steps every time: (1) Write equation with $k \\neq 0$, (2) Solve for $k$, (3) Substitute new inputs.',
      zh: '所有變分題緊守三步：一設含非零常數 $k$ 之方程、二求 $k$、三代入新數據求解。',
    },
    examplePitfallLatex: 'y = \\frac{k}{x} \\Rightarrow k = xy',
  },
  {
    code: 'VAR-04',
    nodeId: 'variations',
    enLabel: 'Partial Variation Single-Constant Trap',
    zhLabel: '部分變誤設單一常數',
    enDescription: 'Using only one constant $k$ (e.g. $y = k + kx$) instead of two independent non-zero constants $k_1, k_2$.',
    zhDescription: '部分變誤只設一個常數 $k$（如 $y = k + kx$），而未設兩個獨立非零常數 $k_1, k_2$。',
    socraticPrompt: {
      en: 'Each "part" of a partial variation needs its own independent constant ($k_1$ and $k_2$). Did you set up two simultaneous equations using both given pairs?',
      zh: '部分變的每一部分都必須配獨立常數（$k_1$ 與 $k_2$）！你是否已用兩組數據列出二元一次聯立方程？',
    },
    remediationTip: {
      en: 'Always declare "Let $y = k_1 + k_2 x$ where $k_1, k_2$ are non-zero constants" to secure full HKDSE method marks.',
      zh: '必寫「設 $y = k_1 + k_2 x$，其中 $k_1$ 及 $k_2$ 為非零常數」，確保奪得 HKDSE 步驟分。',
    },
    examplePitfallLatex: 'y = k_1 + k_2 x^2 \\quad (k_1, k_2 \\neq 0)',
  },
  {
    code: 'VAR-05',
    nodeId: 'variations',
    enLabel: 'Percentage Variation Additive Trap',
    zhLabel: '變分百分變化直接加減陷阱',
    enDescription: 'Adding or subtracting percentage changes directly instead of multiplying/dividing the scale factors $(1 + p)$ and $(1 - q)$.',
    zhDescription: '計算變分百分數變化時直接將百分率加減，而未把倍率因子 $(1 + p)$、$(1 - q)$ 代入公式相乘除。',
    socraticPrompt: {
      en: 'Replace each changed variable with its multiplier (e.g. $+20\\% \\to 1.2x$, $-25\\% \\to 0.75y$), then compute the new ratio $\\frac{z_{\\text{new}}}{z_{\\text{old}}} - 1$.',
      zh: '把每個變數換成新倍率（例如增加 $20\\% \\to 1.2x$，減少 $25\\% \\to 0.75y$），代入變分式求 $\\frac{z_{\\text{新}}}{z_{\\text{原}}} - 1$！',
    },
    remediationTip: {
      en: 'Watch exponents and denominators: if $z = \\frac{kx^2}{y}$, multiply by $(1+p)^2$ and divide by $(1-q)$!',
      zh: '特別留意次方與分母：若 $z = \\frac{kx^2}{y}$，新倍率為 $\\frac{(1+p)^2}{1-q}$。',
    },
    examplePitfallLatex: '\\frac{z_{\\text{new}}}{z_{\\text{old}}} = \\frac{(1+p)^2}{1-q}',
  },

  // ── Node 7: Coordinate Geometry of Straight Lines (COO-01 .. COO-05) ────────
  {
    code: 'COO-01',
    nodeId: 'coordinate_geometry',
    enLabel: 'Slope Inversion (Run over Rise) / Order Slip',
    zhLabel: '斜率分子分母倒置或相減次序出錯',
    enDescription: 'Computing $\\frac{x_2 - x_1}{y_2 - y_1}$ instead of $\\frac{y_2 - y_1}{x_2 - x_1}$, or subtracting in opposite orders for numerator and denominator.',
    zhDescription: '把斜率誤算為 $\\frac{x_2 - x_1}{y_2 - y_1}$，或分子與分母兩點相減的先後次序不一致。',
    socraticPrompt: {
      en: 'Slope is always **rise over run**: $\\frac{y_2 - y_1}{x_2 - x_1}$. Check that $y$-values are on top and both differences start from the SAME point!',
      zh: '斜率永遠是「鉛垂變化除以水平變化」：$\\frac{y_2 - y_1}{x_2 - x_1}$。檢查分子是否為 $y$ 坐標差，且兩者由同一點開始相減！',
    },
    remediationTip: {
      en: 'Label the two points $(x_1, y_1)$ and $(x_2, y_2)$ first, and always wrap negative coordinates in brackets.',
      zh: '先標示 $(x_1, y_1)$ 與 $(x_2, y_2)$，代入負坐標時務必加上括號。',
    },
    examplePitfallLatex: 'm = \\frac{y_2 - y_1}{x_2 - x_1} \\neq \\frac{x_2 - x_1}{y_2 - y_1}',
  },
  {
    code: 'COO-02',
    nodeId: 'coordinate_geometry',
    enLabel: 'General Form Slope / Intercept Sign Slip',
    zhLabel: '直線一般式斜率／截距正負失誤',
    enDescription: 'Reading the slope of $Ax + By + C = 0$ as $\\frac{A}{B}$ instead of $-\\frac{A}{B}$, or missing the minus sign in $x$-intercept $-\\frac{C}{A}$ and $y$-intercept $-\\frac{C}{B}$.',
    zhDescription: '由一般式 $Ax + By + C = 0$ 讀出斜率時漏負號寫成 $\\frac{A}{B}$，或誤把 $x$／$y$ 截距看成 $\\frac{C}{A}$、$\\frac{C}{B}$。',
    socraticPrompt: {
      en: 'Rearrange $Ax + By + C = 0$ into $y = mx + c$, or set $y = 0$ / $x = 0$ explicitly rather than guessing the sign!',
      zh: '把 $Ax + By + C = 0$ 移項化為 $y = mx + c$，或直接代 $y = 0$、$x = 0$ 求解，切勿只憑感覺猜正負號！',
    },
    remediationTip: {
      en: 'When all terms are on the LEFT ($Ax + By + C = 0$), every formula carries a minus sign: $m = -\\frac{A}{B}$, $x\\text{-int} = -\\frac{C}{A}$, $y\\text{-int} = -\\frac{C}{B}$.',
      zh: '當所有項都在等號左邊（$Ax + By + C = 0$）時，斜率與截距公式皆含負號：$m = -\\frac{A}{B}$、$y$ 截距 $= -\\frac{C}{B}$。',
    },
    examplePitfallLatex: 'Ax + By + C = 0 \\Rightarrow m = -\\frac{A}{B} \\neq \\frac{A}{B}',
  },
  {
    code: 'COO-03',
    nodeId: 'coordinate_geometry',
    enLabel: 'Perpendicular Slope Reciprocal / Sign Trap',
    zhLabel: '垂直線斜率負倒數失誤',
    enDescription: 'Taking the reciprocal $\\frac{1}{m}$ without flipping the sign, or flipping the sign $-m$ without taking the reciprocal when lines are perpendicular.',
    zhDescription: '處理垂直線（$L_1 \\perp L_2$）時只取倒數 $\\frac{1}{m}$ 而忘記變號，或只變號寫成 $-m$ 而忘記取倒數。',
    socraticPrompt: {
      en: 'For perpendicular lines, check the product $m_1 \\times m_2 = -1$. Do your two slopes multiply to $-1$ (not $+1$)?',
      zh: '兩直線互相垂直必須滿足 $m_1 \\times m_2 = -1$。把你的兩個斜率相乘，結果是 $-1$ 還是 $+1$？',
    },
    remediationTip: {
      en: 'Perpendicular slope = **flip fraction AND flip sign**: $\\frac{p}{q} \\perp -\\frac{q}{p}$.',
      zh: '求垂直斜率緊記口訣：「**倒轉分數再變正負**」，即 $\\frac{p}{q} \\perp -\\frac{q}{p}$。',
    },
    examplePitfallLatex: 'm_1 \\perp m_2 \\iff m_1 m_2 = -1',
  },
  {
    code: 'COO-04',
    nodeId: 'coordinate_geometry',
    enLabel: 'Distance / Midpoint Sign & Formula Confusion',
    zhLabel: '距離與中點公式加減號混淆',
    enDescription: 'Subtracting coordinates instead of averaging them for the midpoint, adding coordinates inside the distance formula, or forgetting to take the square root.',
    zhDescription: '求中點時誤將兩坐標相減，或算距離時誤把坐標相加、忘記開方。',
    socraticPrompt: {
      en: 'Midpoint is the **average** (add and divide by $2$); Distance uses **differences** squared: $\\sqrt{(x_2 - x_1)^2 + (y_2 - y_1)^2}$. Which one does this problem ask for?',
      zh: '中點是兩坐標的**平均數**（相加除以 $2$）；距離是坐標**差**的平方和再開方。檢查你用的是加法還是減法？',
    },
    remediationTip: {
      en: 'Verify distance instantly on Casio fx-50FH II with `Pol(Δx, Δy)`!',
      zh: '可用 Casio fx-50FH II 按 `Pol(Δx, Δy)` 一鍵核對兩點距離！',
    },
    examplePitfallLatex: 'M = \\left(\\frac{x_1+x_2}{2},\\frac{y_1+y_2}{2}\\right),\\; d = \\sqrt{(x_2-x_1)^2+(y_2-y_1)^2}',
  },
  {
    code: 'COO-05',
    nodeId: 'coordinate_geometry',
    enLabel: 'Straight-Line Graph Sign / Area Factor Slip',
    zhLabel: '直線圖像常數正負或面積漏乘 1/2',
    enDescription: 'Misreading the signs of constants $a, b$ from a straight-line graph $ax + by + 1 = 0$, or forgetting the $\\frac{1}{2}$ factor (or absolute values) in axis-triangle area.',
    zhDescription: '由直線圖像 $ax + by + 1 = 0$ 判斷 $a, b$ 正負時出錯，或計算坐標軸三角形面積時忘記乘 $\\frac{1}{2}$ 或取絕對值。',
    socraticPrompt: {
      en: 'Read the $x$- and $y$-intercepts directly from the axes! Remember length is always positive ($|x\\text{-int}|, |y\\text{-int}|$) and triangle area is $\\frac{1}{2} \\times \\text{base} \\times \\text{height}$.',
      zh: '先看直線與 $x$ 軸、$y$ 軸交點位於原點哪一側！計面積時長度必取正值，並乘以 $\\frac{1}{2}$。',
    },
    remediationTip: {
      en: 'For $ax + by + 1 = 0$: $x$-intercept $= -\\frac{1}{a}$ and $y$-intercept $= -\\frac{1}{b}$—read the sign of each intercept straight off the graph!',
      zh: '對 $ax + by + 1 = 0$：$x$ 截距 $= -\\frac{1}{a}$、$y$ 截距 $= -\\frac{1}{b}$，看圖即知 $a, b$ 正負！',
    },
    examplePitfallLatex: '\\text{Area} = \\frac{1}{2} |x\\text{-int}| \\cdot |y\\text{-int}|',
  },

  // ── Node 8: Linear Inequalities in One Unknown (INQ-01 .. INQ-05) ───────────
  {
    code: 'INQ-01',
    nodeId: 'inequalities',
    enLabel: 'Forgot to Reverse Sign on Negative Multiply/Divide',
    zhLabel: '乘除負數忘記反轉不等號',
    enDescription: 'Dividing or multiplying both sides of an inequality by a negative number without reversing $<$ to $>$ (or $\\le$ to $\\ge$).',
    zhDescription: '不等式兩邊同時乘以或除以負數時，忘記將不等號方向反轉（例如 $-2x > 6$ 誤寫為 $x > -3$）。',
    socraticPrompt: {
      en: 'STOP and check the coefficient of $x$! When you multiply or divide both sides by a **negative** number, what must happen to the inequality sign?',
      zh: '停一停！檢查 $x$ 的係數是否為**負數**：不等式兩邊同乘或同除負數時，不等號方向必須怎樣變化？',
    },
    remediationTip: {
      en: 'Better yet, move $x$ to the side that keeps its coefficient **positive**, or test a number in the original inequality!',
      zh: '安全做法：先把 $x$ 移至係數為**正數**的一邊，或代入一個數字回原式驗算方向！',
    },
    examplePitfallLatex: '-2x > 6 \\Rightarrow x < -3 \\;(\\text{NOT } x > -3)',
  },
  {
    code: 'INQ-02',
    nodeId: 'inequalities',
    enLabel: 'Compound "AND" vs. "OR" Logic Confusion',
    zhLabel: '複合不等式「及」與「或」邏輯混淆',
    enDescription: 'Taking the union instead of the overlap (intersection) for an "and" inequality, or taking the overlap instead of the union for an "or" inequality.',
    zhDescription: '將「及（and）」誤取併集，或將「或（or）」誤取交集，特別是在兩個同向不等式重疊時判斷相反。',
    socraticPrompt: {
      en: 'Sketch BOTH solutions on a number line! **"AND"** needs the double-shaded **overlap** (stricter); **"OR"** keeps **everything shaded** (wider).',
      zh: '在數線上同時畫出兩條解線！**「及 (and)」**要取兩者重疊部分（較嚴格）；**「或 (or)」**要取全部覆蓋部分（較寬鬆）。',
    },
    remediationTip: {
      en: 'Same-direction shortcut: for $x > 2$ and $x > 5$, AND keeps $x > 5$ (tighter), OR keeps $x > 2$ (wider).',
      zh: '同向口訣：「及」取較嚴格（$x>2$ 及 $x>5 \\Rightarrow x>5$），「或」取較寬鬆（$x>2$ 或 $x>5 \\Rightarrow x>2$）。',
    },
    examplePitfallLatex: '(x > 2 \\text{ and } x > 5) \\iff x > 5; \\quad (x > 2 \\text{ or } x > 5) \\iff x > 2',
  },
  {
    code: 'INQ-03',
    nodeId: 'inequalities',
    enLabel: 'Strict vs. Inclusive Boundary Error',
    zhLabel: '嚴格不等號與包含等號混淆',
    enDescription: 'Confusing $<$ / $>$ (open circle, excludes endpoint) with $\\le$ / $\\ge$ (closed circle, includes endpoint), or misreading "at most" / "at least".',
    zhDescription: '混淆 $<$／$>$（空心點，不含端點）與 $\\le$／$\\ge$（實心點，含端點），或誤解「不多於／不少於」。',
    socraticPrompt: {
      en: 'Check the endpoint carefully: does the inequality allow equality ($\\le, \\ge$, closed dot $\\bullet$) or strictly exclude it ($<, >$, open dot $\\circ$)?',
      zh: '細心檢查端點：不等號有「$=$」號（實心點 $\\bullet$，包含端點）還是沒有「$=$」號（空心點 $\\circ$，不含端點）？',
    },
    remediationTip: {
      en: 'EMI wording guide: **"at most" / "not more than"** $\\to \\le$; **"at least" / "not less than"** $\\to \\ge$; **"less than"** $\\to <$.',
      zh: '英文關鍵字：「at most / not greater than」用 $\\le$；「at least / not less than」用 $\\ge$。',
    },
    examplePitfallLatex: '\\text{at most } k \\iff x \\le k; \\quad \\text{at least } k \\iff x \\ge k',
  },
  {
    code: 'INQ-04',
    nodeId: 'inequalities',
    enLabel: 'Fraction-Clearing / Negative Bracket Slip',
    zhLabel: '分數通分漏乘或負括號展開出錯',
    enDescription: 'Forgetting to multiply standalone constants when clearing denominators, or failing to distribute a negative sign across a numerator or bracket.',
    zhDescription: '通分去分母時漏乘常數項，或展開分子／括號前的負號時忘記把括號內各項變號。',
    socraticPrompt: {
      en: 'When multiplying through by the LCM of denominators, did EVERY term (including standalone integers) get multiplied, and were numerators kept inside brackets?',
      zh: '全式同乘分母的最小公倍數時，每一個獨立常數項有沒有都乘到？分子有沒有加括號再展開負號？',
    },
    remediationTip: {
      en: 'Always wrap multi-term numerators in brackets before multiplying, e.g. $-\\frac{x-3}{2} \\times 2 = -(x - 3) = -x + 3$.',
      zh: '去分母時先把分子加上括號：$-\\frac{x-3}{2} \\times 2 = -(x - 3) = -x + 3$。',
    },
    examplePitfallLatex: '-(x - 3) = -x + 3 \\neq -x - 3',
  },
  {
    code: 'INQ-05',
    nodeId: 'inequalities',
    enLabel: 'Integer Count / Extremum Off-by-One Error',
    zhLabel: '整數解個數或最大／最小整數差一失誤',
    enDescription: 'Picking the boundary integer when a strict inequality excludes it (e.g. choosing $4$ for $x < 4$), or miscounting integers in $a < x \\le b$ by $1$.',
    zhDescription: '在嚴格不等式（如 $x < 4$）中誤取端點整數 $4$，或計算區間內整數個數時多數／漏數 $1$ 個。',
    socraticPrompt: {
      en: 'List the smallest and largest integers that ACTUALLY satisfy the inequality, then count using $(\\text{largest} - \\text{smallest} + 1)$—and remember $0$ is an integer too!',
      zh: '先寫出實際滿足不等式的最小整數與最大整數，再用「最大 $-$ 最小 $+ 1$」計算（別忘記 $0$ 也是整數！）。',
    },
    remediationTip: {
      en: 'Test BOTH your chosen integer AND the next integer by plugging them straight into the original inequality!',
      zh: '把你選出的整數以及相鄰一個整數同時代回原不等式驗算，百分百杜絕差一錯誤！',
    },
    examplePitfallLatex: 'x < 4 \\Rightarrow \\text{greatest integer is } 3 \\;(\\text{not } 4)',
  },
];

export const MISTAKE_MAP: Record<MistakeCode, MistakeDefinition> = MISTAKE_TAXONOMY.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<MistakeCode, MistakeDefinition>
);

export function getMistakesByNode(nodeId: SkillNodeId): MistakeDefinition[] {
  return MISTAKE_TAXONOMY.filter((item) => item.nodeId === nodeId);
}
