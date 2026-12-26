import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { NON_FOUNDATION_EXCLUSION_KEYWORDS, SYLLABUS_NODES } from '../data/syllabus';
import { MISTAKE_MAP, MISTAKE_TAXONOMY } from '../data/mistakeTaxonomy';
import { QuestionSessionEngine } from '../engine/questionEngine';
import { gradeMcSelection, gradeShortInput } from '../engine/grader';
import { parseMathSegments } from '../components/MathText';
import type { Tier } from '../types';

function assertValidKaTeXProse(text: string, context: string): void {
  const segments = parseMathSegments(text);
  // Ensure no unclosed raw dollar signs remain in text segments
  for (const seg of segments) {
    if (seg.type === 'inline' || seg.type === 'display') {
      expect(
        () =>
          katex.renderToString(seg.content, {
            displayMode: seg.type === 'display',
            throwOnError: true,
            strict: 'warn',
          }),
        `KaTeX error in ${context}: "${seg.content}"`
      ).not.toThrow();
    } else {
      // Ensure no raw LaTeX command leaked outside math delimiters
      expect(seg.content, `Raw LaTeX leaked in ${context}`).not.toMatch(/\\(frac|sqrt|dfrac|times|cdot|neq|pm)/);
    }
  }
}

describe('Procedural Foundation Generators, Syllabus Guardrails & KaTeX Integrity', () => {
  it('defines exactly 6 Foundation nodes and 30 unique bilingual mistake codes (5 per node)', () => {
    expect(SYLLABUS_NODES).toHaveLength(6);
    expect(MISTAKE_TAXONOMY).toHaveLength(30);
    const uniqueCodes = new Set(MISTAKE_TAXONOMY.map((m) => m.code));
    expect(uniqueCodes.size).toBe(30);

    for (const node of SYLLABUS_NODES) {
      const nodeCodes = MISTAKE_TAXONOMY.filter((m) => m.nodeId === node.id);
      expect(nodeCodes).toHaveLength(5);
    }

    // Validate all KaTeX inside taxonomy descriptions, prompts, tips, and pitfalls
    for (const item of MISTAKE_TAXONOMY) {
      assertValidKaTeXProse(item.enDescription, `${item.code}.enDescription`);
      assertValidKaTeXProse(item.zhDescription, `${item.code}.zhDescription`);
      assertValidKaTeXProse(item.socraticPrompt.en, `${item.code}.socraticPrompt.en`);
      assertValidKaTeXProse(item.socraticPrompt.zh, `${item.code}.socraticPrompt.zh`);
      assertValidKaTeXProse(item.remediationTip.en, `${item.code}.remediationTip.en`);
      assertValidKaTeXProse(item.remediationTip.zh, `${item.code}.remediationTip.zh`);
      expect(() =>
        katex.renderToString(item.examplePitfallLatex, { throwOnError: true })
      ).not.toThrow();
    }
  });

  it('generates non-repeating, valid Foundation-only, auto-gradable problems across all 6 nodes x Tiers 1–5', () => {
    const engine = new QuestionSessionEngine(500);
    const tiers: Tier[] = [1, 2, 3, 4, 5];

    for (const node of SYLLABUS_NODES) {
      for (const tier of tiers) {
        const seenInBatch = new Set<string>();

        for (let sample = 0; sample < 6; sample++) {
          const format = sample % 2 === 0 ? 'mc' : 'short_input';
          const q = engine.nextQuestion(node.id, tier, format);

          // Anti-repetition check within batch
          expect(
            seenInBatch.has(q.seedKey),
            `Duplicate seedKey "${q.seedKey}" in ${node.id} Tier ${tier}`
          ).toBe(false);
          seenInBatch.add(q.seedKey);

          // Strict Foundation-only guardrail check
          const combinedLower = `${q.prompt.en} ${q.prompt.zh} ${q.topicTag.en} ${q.topicTag.zh}`.toLowerCase();
          for (const forbidden of NON_FOUNDATION_EXCLUSION_KEYWORDS) {
            expect(
              combinedLower.includes(forbidden.toLowerCase()),
              `Non-Foundation keyword "${forbidden}" leaked into ${q.id}`
            ).toBe(false);
          }

          // Mistake code integrity check
          expect(MISTAKE_MAP[q.defaultMistakeCode]).toBeDefined();

          // KaTeX validity across EN & ZH prompts, hints, worked steps, and canonicalLatex
          assertValidKaTeXProse(q.prompt.en, `${q.id}.prompt.en`);
          assertValidKaTeXProse(q.prompt.zh, `${q.id}.prompt.zh`);
          assertValidKaTeXProse(q.conceptualNudge.en, `${q.id}.nudge.en`);
          assertValidKaTeXProse(q.conceptualNudge.zh, `${q.id}.nudge.zh`);
          assertValidKaTeXProse(q.checkpointPrompt.en, `${q.id}.checkpoint.en`);
          assertValidKaTeXProse(q.checkpointPrompt.zh, `${q.id}.checkpoint.zh`);
          q.workedSteps.forEach((step, idx) => {
            assertValidKaTeXProse(step.en, `${q.id}.step${idx}.en`);
            assertValidKaTeXProse(step.zh, `${q.id}.step${idx}.zh`);
          });
          expect(() =>
            katex.renderToString(q.canonicalLatex, { throwOnError: true })
          ).not.toThrow();

          // Verify MC options validity (4 unique options, exactly 1 correct, distractors have valid mistake codes)
          expect(q.options).toBeDefined();
          expect(
            q.options!.length,
            `Option collision in ${q.id}: ${JSON.stringify(q.options)}`
          ).toBe(4);
          const correctOpts = q.options!.filter((o) => o.isCorrect);
          expect(correctOpts).toHaveLength(1);
          for (const opt of q.options!) {
            expect(() =>
              katex.renderToString(opt.latex, { throwOnError: true })
            ).not.toThrow();
            if (!opt.isCorrect) {
              expect(opt.mistakeCode).toBeDefined();
              expect(MISTAKE_MAP[opt.mistakeCode!]).toBeDefined();
            }
          }

          // Self-consistency check: canonicalAnswer MUST grade as 'correct' in our two-layer grader!
          const shortCheck = gradeShortInput(q, q.canonicalAnswer);
          expect(
            shortCheck.status,
            `Canonical answer "${q.canonicalAnswer}" failed grader for ${q.id}: ${JSON.stringify(shortCheck)}`
          ).toBe('correct');

          const mcCheck = gradeMcSelection(q, correctOpts[0].id);
          expect(mcCheck.status).toBe('correct');
        }
      }
    }
  });
});
