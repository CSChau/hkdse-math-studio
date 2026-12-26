# HKDSE Math Studio — Adaptive Foundation Learning Journey

A modular, bilingual (**English / 繁體中文**) web and mobile learning application for **HKDSE Mathematics (Compulsory Part — Foundation Topics)**.

## Key Features
- **6 HKDSE Foundation Skill Nodes (Tiers 1–5):**
  1. Laws of Indices & Change of Subject (指數定律與主項變換)
  2. Factorization & Percentages (因式分解與百分法)
  3. Quadratic Equations (一元二次方程)
  4. Functions & Graphs (函數與圖像)
  5. Polynomials (多項式)
  6. Variations (變分)
- **Strict Syllabus Guardrail:** Excludes all HKDSE Non-Foundation topics (complex numbers, sum/product of roots, completing the square, rational indices, logarithms, exponential equations, polynomial HCF/LCM).
- **Zero-Repetition Procedural Engine:** Parameterized generators for both Multiple-Choice (smart mistake-mapped distractors) and Short Math Input with session anti-repetition tracking.
- **Clamped Adaptive Diagnostic & Mastery Routing:** Self-rating (1–3) launches a 3-question diagnostic stepping by at most ±1 tier and strictly clamped within `[Tier 1, Tier 4]`. Mastery is earned only after clearing Tier 5 at ≥80% accuracy across at least 5 questions.
- **Deterministic Two-Layer Auto-Grader:** Layer 1 verifies algebraic equivalence via a safe recursive-descent AST parser (zero `eval`); Layer 2 validates required structural form (`positive_indices`, `subject_isolated`, `fully_factorized`, `expanded_polynomial`, `simplified_numeric`).
- **30-Code Bilingual Mistake Taxonomy & 3-Level Socratic Tutor:** Works 100% offline with a deterministic Socratic fallback, plus an optional Gemini / OpenAI-compatible adapter guarded by strict double-escaped KaTeX JSON validation.
- **Gamified Skill Tree, Mistake Clinic & Local Persistence:** Persists progress in `localStorage` with teacher JSON export and reset controls.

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
