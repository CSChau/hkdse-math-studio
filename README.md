# HKDSE Math Studio — Adaptive Foundation Learning Journey

A modular, bilingual (**English / 繁體中文**) web and mobile learning application for **HKDSE Mathematics (Compulsory Part — Foundation Topics)**.

## Key Features
- **8 HKDSE Foundation Skill Nodes (Tiers 1–5) — Tuned for Mixed-Ability EMI & CMI Learners:**
  1. Laws of Indices & Change of Subject (指數定律與主項變換)
  2. Factorization & Percentages (因式分解與百分法)
  3. Quadratic Equations (一元二次方程)
  4. Functions & Graphs (函數與圖像)
  5. Polynomials (多項式)
  6. Variations (變分)
  7. Coordinate Geometry of Straight Lines (直線坐標幾何)
  8. Linear Inequalities in One Unknown (一元一次不等式)
- **Strict Syllabus Guardrail:** Excludes all HKDSE Non-Foundation topics (complex numbers, equations of circles & loci, quadratic inequalities, linear programming, base conversion, sum/product of roots, completing the square, graph transformations, rational indices, logarithms, exponential equations, polynomial HCF/LCM).
- **Paper 2 MC-Only Game Mode & Dynamic SVG Diagrams:** 4-option (`A`–`D`) HKDSE Paper 2 gameplay with smart mistake-mapped distractors, keyboard shortcuts (`A`–`D` & `Enter`), combo streak tracking, Roman-numeral (`I, II, III`) statement checks, dynamic inline SVG **quadratic parabolas**, **straight-line coordinate graphs**, and **number lines** (`QuestionDiagram`), and session anti-repetition tracking.
- **Learner-Diversity Paper 2 Exam Toolkit & Casio fx-50FH II Tips:** Built-in Option Strike-Out / Elimination (`×` button or right-click on A–D choices), **Dual-Language (`EN ↔ 繁中`) Term Peek** with automatic in-question keyword detection, and a 3-tab reference drawer (**Core Formulas**, **Paper 2 Shortcuts**, and HKEAA-approved **Casio fx-50FH II** physical keycap workflows across all 8 nodes) persisted in `localStorage`.
- **Clamped Adaptive Diagnostic & Mastery Routing:** Self-rating (1–3) launches a 3-question Paper 2 MC diagnostic stepping by at most ±1 tier and strictly clamped within `[Tier 1, Tier 4]`. Mastery is earned only after clearing Tier 5 at ≥80% accuracy across at least 5 questions.
- **40-Code Bilingual Mistake Taxonomy & 3-Level Socratic Tutor:** Works 100% offline with a deterministic Socratic fallback (plus an optional Gemini / OpenAI-compatible adapter guarded by strict double-escaped KaTeX JSON validation) and authentic Hong Kong HKDSE EMI / 繁體中文 terminology.
- **Gamified Skill Tree, Mistake Clinic & Local Persistence:** Persists progress in `localStorage` with automatic schema backfill and teacher JSON export/reset controls.

## Local Development

```bash
npm install
npm run dev
```

## Testing & Production Build

```bash
npm test
npm run build
```

## Zero-Cost Static Deployment

Pre-configured for one-click import via [netlify.toml](./netlify.toml) (`public/_redirects` included) and [vercel.json](./vercel.json):
- **Build command:** `npm run build`
- **Publish directory:** `dist`
