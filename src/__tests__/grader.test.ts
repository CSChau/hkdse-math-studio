import { describe, expect, it } from 'vitest';
import { gradeShortInput } from '../engine/grader';
import type { QuestionSpec } from '../types';

function makeSpec(partial: Partial<QuestionSpec>): QuestionSpec {
  return {
    id: 'test-q',
    templateId: 'test',
    seedKey: 'test',
    nodeId: 'indices_subject',
    tier: 3,
    format: 'short_input',
    topicTag: { en: 'Test', zh: '測試' },
    prompt: { en: 'Test', zh: '測試' },
    answerType: 'expression',
    canonicalAnswer: 'x^2',
    canonicalLatex: 'x^2',
    requiredForm: 'none',
    defaultMistakeCode: 'IND-01',
    conceptualNudge: { en: '', zh: '' },
    checkpointPrompt: { en: '', zh: '' },
    workedSteps: [],
    ...partial,
  };
}

describe('Two-Layer Deterministic Auto-Grader', () => {
  it('Layer 1 normalizes implicit multiplication, unicode minus, and whitespace', () => {
    const q = makeSpec({
      canonicalAnswer: '2*x - 3*y',
      variables: ['x', 'y'],
      requiredForm: 'none',
    });

    const res = gradeShortInput(q, '  2x − 3y ');
    expect(res.status).toBe('correct');
    expect(res.layer1Equivalent).toBe(true);
    expect(res.layer2FormValid).toBe(true);
  });

  it('Layer 2 catches algebraically equivalent negative indices (positive_indices required) vs truly incorrect answers', () => {
    const q = makeSpec({
      nodeId: 'indices_subject',
      canonicalAnswer: 'x^5/y^6',
      variables: ['x', 'y'],
      requiredForm: 'positive_indices',
      defaultMistakeCode: 'IND-02',
    });

    // Correct form
    const ok = gradeShortInput(q, 'x^5 / y^6');
    expect(ok.status).toBe('correct');

    // Algebraically equivalent but negative index -> wrong_form (Layer 1 true, Layer 2 false)
    const wrongForm = gradeShortInput(q, 'x^5 * y^-6');
    expect(wrongForm.status).toBe('wrong_form');
    expect(wrongForm.layer1Equivalent).toBe(true);
    expect(wrongForm.layer2FormValid).toBe(false);
    expect(wrongForm.detectedMistakeCode).toBe('IND-02');

    // Algebraically equivalent but uncombined repeated base -> wrong_form
    const unsimplified = gradeShortInput(q, '(x^2 * x^3) / y^6');
    expect(unsimplified.status).toBe('wrong_form');
    expect(unsimplified.layer1Equivalent).toBe(true);
    expect(unsimplified.layer2FormValid).toBe(false);

    // Genuinely incorrect -> incorrect (Layer 1 false)
    const wrong = gradeShortInput(q, 'x^5 * y^6');
    expect(wrong.status).toBe('incorrect');
    expect(wrong.layer1Equivalent).toBe(false);
  });

  it('Layer 2 catches incomplete factorization vs completely factorized vs incorrect', () => {
    const q = makeSpec({
      nodeId: 'factorization_percent',
      canonicalAnswer: '2(x-3)(x+3)',
      variables: ['x'],
      requiredForm: 'fully_factorized',
      expectedFactorCount: 2,
      defaultMistakeCode: 'FAC-01',
    });

    // Fully factorized (any factor order accepted!)
    expect(gradeShortInput(q, '2(x+3)(x-3)').status).toBe('correct');

    // Incomplete factorization: algebraically equal to 2x^2 - 18, but not fully factored
    const incomplete = gradeShortInput(q, '2(x^2 - 9)');
    expect(incomplete.status).toBe('wrong_form');
    expect(incomplete.layer1Equivalent).toBe(true);
    expect(incomplete.layer2FormValid).toBe(false);
    expect(incomplete.detectedMistakeCode).toBe('FAC-01');

    // Expanded original expression -> wrong_form
    const expanded = gradeShortInput(q, '2x^2 - 18');
    expect(expanded.status).toBe('wrong_form');
    expect(expanded.layer1Equivalent).toBe(true);
    expect(expanded.layer2FormValid).toBe(false);

    // Unextracted numeric common factor inside bracket -> wrong_form
    const commonInside = gradeShortInput(q, '(2x - 6)(x + 3)');
    expect(commonInside.status).toBe('wrong_form');
    expect(commonInside.layer1Equivalent).toBe(true);

    // Wrong factorization -> incorrect
    const wrong = gradeShortInput(q, '2(x - 9)(x + 9)');
    expect(wrong.status).toBe('incorrect');
    expect(wrong.layer1Equivalent).toBe(false);
  });

  it('Layer 2 catches un-isolated subject in Change of Subject equations', () => {
    const q = makeSpec({
      nodeId: 'indices_subject',
      answerType: 'equation_subject',
      subjectVariable: 'x',
      canonicalAnswer: 'x = (5 - 2b)/(a - c)',
      variables: ['x', 'a', 'b', 'c'],
      requiredForm: 'subject_isolated',
      defaultMistakeCode: 'IND-05',
      wrongPatterns: [{ expr: '(5 + 2b)/(a - c)', mistakeCode: 'IND-04' }],
    });

    // Properly isolated (including sign-negated equivalent (2b - 5)/(c - a))
    expect(gradeShortInput(q, 'x = (5 - 2b)/(a - c)').status).toBe('correct');
    expect(gradeShortInput(q, 'x = (2b - 5)/(c - a)').status).toBe('correct');
    expect(gradeShortInput(q, '(5 - 2b)/(a - c) = x').status).toBe('correct');

    // Equivalent equation but subject x NOT isolated -> wrong_form with IND-05
    const notIsolated = gradeShortInput(q, 'x(a - c) = 5 - 2b');
    expect(notIsolated.status).toBe('wrong_form');
    expect(notIsolated.layer1Equivalent).toBe(true);
    expect(notIsolated.layer2FormValid).toBe(false);
    expect(notIsolated.detectedMistakeCode).toBe('IND-05');

    // Subject still on RHS -> wrong_form with IND-05
    const stillBothSides = gradeShortInput(q, 'x = (cx + 5 - 2b)/a');
    expect(stillBothSides.status).toBe('wrong_form');
    expect(stillBothSides.layer1Equivalent).toBe(true);
    expect(stillBothSides.detectedMistakeCode).toBe('IND-05');

    // Transposition sign error -> incorrect with IND-04
    const signError = gradeShortInput(q, 'x = (5 + 2b)/(a - c)');
    expect(signError.status).toBe('incorrect');
    expect(signError.detectedMistakeCode).toBe('IND-04');
  });

  it('handles roots_set order-insensitively and detects missing negative root (QUD-01) and sign flip (QUD-02)', () => {
    const q = makeSpec({
      nodeId: 'quadratic_equations',
      answerType: 'roots_set',
      canonicalAnswer: '-3, 5',
      defaultMistakeCode: 'QUD-02',
    });

    expect(gradeShortInput(q, '5, -3').status).toBe('correct');
    expect(gradeShortInput(q, 'x = -3 or x = 5').status).toBe('correct');

    const missingOne = gradeShortInput(q, '5');
    expect(missingOne.status).toBe('incorrect');
    expect(missingOne.detectedMistakeCode).toBe('QUD-01');

    const signFlipped = gradeShortInput(q, '3, -5');
    expect(signFlipped.status).toBe('incorrect');
    expect(signFlipped.detectedMistakeCode).toBe('QUD-02');
  });

  it('handles coordinate pairs and detects vertex sign reversal (FUN-02)', () => {
    const q = makeSpec({
      nodeId: 'functions_graphs',
      answerType: 'coordinate',
      canonicalAnswer: '(3, -5)',
      defaultMistakeCode: 'FUN-02',
    });

    expect(gradeShortInput(q, '(3, -5)').status).toBe('correct');
    const flipped = gradeShortInput(q, '(-3, -5)');
    expect(flipped.status).toBe('incorrect');
    expect(flipped.detectedMistakeCode).toBe('FUN-02');
  });

  it('passes both Layer 1 and Layer 2 for commutative and algebraically reordered valid forms', () => {
    // 1. Commutative factorized products: 2(x-3)(x+3) vs 2(x+3)(x-3) vs (x+3)(x-3)*2 vs 2(3+x)(-3+x) vs -2(3-x)(x+3)
    const facQ = makeSpec({
      nodeId: 'factorization_percent',
      canonicalAnswer: '2(x-3)(x+3)',
      variables: ['x'],
      requiredForm: 'fully_factorized',
      expectedFactorCount: 2,
      defaultMistakeCode: 'FAC-01',
    });
    for (const ans of [
      '2(x-3)(x+3)',
      '2(x+3)(x-3)',
      '(x+3)(x-3)*2',
      '(x-3)*2*(x+3)',
      '2(3+x)(-3+x)',
      '-2(3-x)(x+3)',
    ]) {
      const r = gradeShortInput(facQ, ans);
      expect(r.status, `Expected "${ans}" to pass both layers`).toBe('correct');
      expect(r.layer1Equivalent).toBe(true);
      expect(r.layer2FormValid).toBe(true);
    }

    // 2. Commutative 3-factor cubic & 4-term grouping factorization
    const cubicQ = makeSpec({
      nodeId: 'polynomials',
      canonicalAnswer: '(x-1)(x+2)(x-3)',
      variables: ['x'],
      requiredForm: 'fully_factorized',
      expectedFactorCount: 3,
      defaultMistakeCode: 'PLY-05',
    });
    for (const ans of [
      '(x-3)(x-1)(x+2)',
      '(2+x)(x-3)(-1+x)',
      '(x+2)(x-3)(x-1)',
    ]) {
      const r = gradeShortInput(cubicQ, ans);
      expect(r.status, `Expected cubic "${ans}" to pass both layers`).toBe('correct');
      expect(r.layer1Equivalent).toBe(true);
      expect(r.layer2FormValid).toBe(true);
    }

    // 3. Commutative linear / expanded polynomial expressions: 5-x vs -x+5
    const polyQ = makeSpec({
      nodeId: 'polynomials',
      canonicalAnswer: '5-x',
      variables: ['x'],
      requiredForm: 'expanded_polynomial',
      defaultMistakeCode: 'PLY-03',
    });
    for (const ans of ['5-x', '5 - x', '-x + 5', '-x+5', '5 − x']) {
      const r = gradeShortInput(polyQ, ans);
      expect(r.status, `Expected polynomial "${ans}" to pass both layers`).toBe('correct');
      expect(r.layer1Equivalent).toBe(true);
      expect(r.layer2FormValid).toBe(true);
    }

    // 4. Order-insensitive roots sets: x=2, -3 vs -3, 2 vs x=-3 or x=2 vs 2 或 -3
    const rootsQ = makeSpec({
      nodeId: 'quadratic_equations',
      answerType: 'roots_set',
      canonicalAnswer: '-3, 2',
      defaultMistakeCode: 'QUD-02',
    });
    for (const ans of ['x=2, -3', '-3, 2', '2, -3', 'x = -3 or x = 2', 'x = 2 或 x = -3', '2; -3']) {
      const r = gradeShortInput(rootsQ, ans);
      expect(r.status, `Expected roots "${ans}" to pass both layers`).toBe('correct');
      expect(r.layer1Equivalent).toBe(true);
      expect(r.layer2FormValid).toBe(true);
    }

    // 5. Commutative change of subject & sign-negated equivalent fraction
    const subjQ = makeSpec({
      nodeId: 'indices_subject',
      answerType: 'equation_subject',
      subjectVariable: 'x',
      canonicalAnswer: 'x = (2by - a)/(3 - y)',
      variables: ['x', 'y', 'a', 'b'],
      requiredForm: 'subject_isolated',
      defaultMistakeCode: 'IND-05',
    });
    for (const ans of [
      'x = (2by - a)/(3 - y)',
      'x = (-a + 2yb)/(-y + 3)',
      'x = (a - 2by)/(y - 3)',
      '(a - 2by)/(y - 3) = x',
      '(2yb - a)/(3 - y)',
    ]) {
      const r = gradeShortInput(subjQ, ans);
      expect(r.status, `Expected subject "${ans}" to pass both layers`).toBe('correct');
      expect(r.layer1Equivalent).toBe(true);
      expect(r.layer2FormValid).toBe(true);
    }

    // 6. Commutative positive-indices fractions
    const indQ = makeSpec({
      nodeId: 'indices_subject',
      canonicalAnswer: 'x^7/(4y^6)',
      variables: ['x', 'y'],
      requiredForm: 'positive_indices',
      defaultMistakeCode: 'IND-02',
    });
    for (const ans of ['x^7/(4y^6)', 'x^7/(y^6 * 4)', '(1/4)*(x^7/y^6)']) {
      const r = gradeShortInput(indQ, ans);
      expect(r.status, `Expected indices "${ans}" to pass both layers`).toBe('correct');
      expect(r.layer1Equivalent).toBe(true);
      expect(r.layer2FormValid).toBe(true);
    }
  });
});
