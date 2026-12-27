import { describe, expect, it } from 'vitest';
import katex from 'katex';
import { NON_FOUNDATION_EXCLUSION_KEYWORDS, SYLLABUS_NODES } from '../data/syllabus';
import { MISTAKE_MAP, MISTAKE_TAXONOMY } from '../data/mistakeTaxonomy';
import { PAPER2_TOOLKIT } from '../data/paper2Toolkit';
import { QuestionSessionEngine } from '../engine/questionEngine';
import { pickPracticeFormat } from '../engine/adaptiveRouter';
import { gradeMcSelection, gradeShortInput } from '../engine/grader';
import { parseMathSegments, splitTopLevelBold } from '../components/MathText';
import type { Tier } from '../types';

function assertValidKaTeXProse(text: string, context: string): void {
  const blocks = splitTopLevelBold(text);
  for (const block of blocks) {
    const segments = parseMathSegments(block.text);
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
        // Ensure no raw LaTeX command, unclosed $, or unmatched ** leaked into prose
        expect(seg.content, `Raw LaTeX leaked in ${context}`).not.toMatch(/\\(frac|sqrt|dfrac|times|cdot|neq|pm)/);
        expect(seg.content, `Suspicious unclosed math $ in ${context}`).not.toMatch(/\$[a-zA-Z]/);
        expect(seg.content, `Unmatched ** bold delimiter in ${context}`).not.toContain('**');
      }
    }
  }
}

describe('Procedural Foundation Generators, Paper 2 MC Archetypes & KaTeX Integrity', () => {
  it('defines exactly 8 Foundation nodes and 40 unique bilingual mistake codes (5 per node)', () => {
    expect(SYLLABUS_NODES).toHaveLength(8);
    expect(MISTAKE_TAXONOMY).toHaveLength(40);
    const uniqueCodes = new Set(MISTAKE_TAXONOMY.map((m) => m.code));
    expect(uniqueCodes.size).toBe(40);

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

  it('routes Paper 2 practice sessions strictly in MC format by default', () => {
    const tiers: Tier[] = [1, 2, 3, 4, 5];
    for (const tier of tiers) {
      for (let i = 0; i < 6; i++) {
        expect(pickPracticeFormat(tier, i)).toBe('mc');
      }
    }
  });

  it('generates non-repeating, valid Foundation-only, auto-gradable problems across all 8 nodes x Tiers 1–5', () => {
    const engine = new QuestionSessionEngine(800);
    const tiers: Tier[] = [1, 2, 3, 4, 5];

    for (const node of SYLLABUS_NODES) {
      for (const tier of tiers) {
        const seenInBatch = new Set<string>();

        for (let sample = 0; sample < 6; sample++) {
          const q = engine.nextQuestion(node.id, tier, 'mc');

          // Anti-repetition check within batch
          expect(
            seenInBatch.has(q.seedKey),
            `Duplicate seedKey "${q.seedKey}" in ${node.id} Tier ${tier}`
          ).toBe(false);
          seenInBatch.add(q.seedKey);

          // Strict Foundation-only guardrail check (including statements & bilingual MC labels)
          const statementText = q.statements?.map((s) => `${s.text.en} ${s.text.zh}`).join(' ') ?? '';
          const optLabelText = q.options?.map((o) => (o.label ? `${o.label.en} ${o.label.zh}` : '')).join(' ') ?? '';
          const combinedLower = `${q.prompt.en} ${q.prompt.zh} ${q.topicTag.en} ${q.topicTag.zh} ${statementText} ${optLabelText}`.toLowerCase();
          for (const forbidden of NON_FOUNDATION_EXCLUSION_KEYWORDS) {
            expect(
              combinedLower.includes(forbidden.toLowerCase()),
              `Non-Foundation keyword "${forbidden}" leaked into ${q.id}`
            ).toBe(false);
          }

          // Mistake code integrity check
          expect(MISTAKE_MAP[q.defaultMistakeCode]).toBeDefined();

          // KaTeX validity across EN & ZH prompts, hints, worked steps, statements, diagrams, and canonicalLatex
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
          if (q.statements) {
            expect(q.statements.length).toBeGreaterThanOrEqual(2);
            q.statements.forEach((st) => {
              assertValidKaTeXProse(st.text.en, `${q.id}.stmt.${st.roman}.en`);
              assertValidKaTeXProse(st.text.zh, `${q.id}.stmt.${st.roman}.zh`);
            });
          }
          if (q.diagram) {
            if (q.diagram.kind === 'quadratic_parabola') {
              expect(Number.isFinite(q.diagram.a) && q.diagram.a !== 0).toBe(true);
              expect(() =>
                katex.renderToString(q.diagram!.kind === 'quadratic_parabola' ? q.diagram!.equationLatex : '', { throwOnError: true })
              ).not.toThrow();
            } else if (q.diagram.kind === 'straight_line') {
              expect(q.diagram.lines.length).toBeGreaterThanOrEqual(1);
              if (q.diagram.equationBadgeLatex) {
                expect(() =>
                  katex.renderToString(q.diagram!.kind === 'straight_line' ? q.diagram!.equationBadgeLatex! : '', { throwOnError: true })
                ).not.toThrow();
              }
            } else if (q.diagram.kind === 'number_line') {
              expect(Boolean(q.diagram.rays?.length || q.diagram.interval)).toBe(true);
              if (q.diagram.captionLatex) {
                expect(() =>
                  katex.renderToString(q.diagram!.kind === 'number_line' ? q.diagram!.captionLatex! : '', { throwOnError: true })
                ).not.toThrow();
              }
            }
          }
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
            if (opt.label) {
              assertValidKaTeXProse(opt.label.en, `${q.id}.opt.${opt.id}.en`);
              assertValidKaTeXProse(opt.label.zh, `${q.id}.opt.${opt.id}.zh`);
            }
            if (!opt.isCorrect) {
              expect(opt.mistakeCode).toBeDefined();
              expect(MISTAKE_MAP[opt.mistakeCode!]).toBeDefined();
            }
          }

          // Self-consistency checks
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

  it('exercises every HKDSE Paper 2 archetype across Percentages, Functions, Coordinate Geometry & Inequalities cleanly', () => {
    const engine = new QuestionSessionEngine(1200);
    const seenTemplates = new Set<string>();
    const expectedTemplates = [
      'fac-t2-weighted-group',
      'fac-t3-cost-vs-selling-base',
      'fac-t4-multi-period-compound',
      'fac-t4-successive-pct',
      'fac-t5-equal-selling-trap',
      'fac-t5-three-person-chain',
      'fun-t2-symmetric-cancel',
      'fun-t3-svg-ab-signs',
      'fun-t3-svg-ac-signs',
      'fun-t4-composite-quad',
      'fun-t4-svg-hline-symmetry',
      'fun-t5-parabola-triangle-area',
      'fun-t5-roman-statements',
      'coo-t1-slope',
      'coo-t1-midpoint',
      'coo-t1-distance',
      'coo-t2-general-slope-int',
      'coo-t2-perp-parallel-k',
      'coo-t3-line-eq-perp',
      'coo-t3-svg-line-signs',
      'coo-t4-intersection',
      'coo-t4-svg-axis-triangle',
      'coo-t5-svg-roman-two-lines',
      'coo-t5-perp-bisector',
      'inq-t1-neg-flip',
      'inq-t1-svg-numberline',
      'inq-t2-brackets',
      'inq-t2-fractional',
      'inq-t3-compound-and',
      'inq-t3-greatest-least-int',
      'inq-t4-compound-or',
      'inq-t4-count-integers',
      'inq-t5-and-or-trap',
      'inq-t5-word-problem',
    ];

    for (const nodeId of ['factorization_percent', 'functions_graphs', 'coordinate_geometry', 'inequalities'] as const) {
      for (const tier of [1, 2, 3, 4, 5] as Tier[]) {
        for (let i = 0; i < 35; i++) {
          const q = engine.nextQuestion(nodeId, tier, 'mc');
          seenTemplates.add(q.templateId);

          assertValidKaTeXProse(q.prompt.en, `${q.id}.prompt.en`);
          assertValidKaTeXProse(q.prompt.zh, `${q.id}.prompt.zh`);
          assertValidKaTeXProse(q.conceptualNudge.en, `${q.id}.nudge.en`);
          assertValidKaTeXProse(q.conceptualNudge.zh, `${q.id}.nudge.zh`);
          assertValidKaTeXProse(q.checkpointPrompt.en, `${q.id}.checkpoint.en`);
          assertValidKaTeXProse(q.checkpointPrompt.zh, `${q.id}.checkpoint.zh`);
          for (const st of q.statements ?? []) {
            assertValidKaTeXProse(st.text.en, `${q.id}.stmt.${st.roman}.en`);
            assertValidKaTeXProse(st.text.zh, `${q.id}.stmt.${st.roman}.zh`);
          }
          expect(q.options).toHaveLength(4);
          for (const opt of q.options!) {
            expect(() =>
              katex.renderToString(opt.latex, { throwOnError: true })
            ).not.toThrow();
            if (opt.label) {
              assertValidKaTeXProse(opt.label.en, `${q.id}.opt.${opt.id}.en`);
              assertValidKaTeXProse(opt.label.zh, `${q.id}.opt.${opt.id}.zh`);
            }
          }
          const correctOpt = q.options!.find((o) => o.isCorrect)!;
          expect(gradeMcSelection(q, correctOpt.id).status).toBe('correct');
        }
      }
    }

    for (const tpl of expectedTemplates) {
      expect(seenTemplates.has(tpl), `Expected template "${tpl}" was never generated`).toBe(true);
    }
  });

  it('validates all 8 nodes of PAPER2_TOOLKIT (formulas, Paper 2 shortcuts, Casio fx-50FH II tips, dual-language glossaries) for KaTeX & Foundation-only scope', () => {
    for (const node of SYLLABUS_NODES) {
      const tk = PAPER2_TOOLKIT[node.id];
      expect(tk, `Missing toolkit for ${node.id}`).toBeDefined();
      expect(tk.formulas.length).toBeGreaterThanOrEqual(3);
      expect(tk.shortcuts.length).toBeGreaterThanOrEqual(2);
      expect(tk.casioTips.length).toBeGreaterThanOrEqual(2);
      expect(tk.glossary.length).toBeGreaterThanOrEqual(4);

      for (const f of tk.formulas) {
        expect(() =>
          katex.renderToString(f.latex, { throwOnError: true, strict: 'warn' })
        ).not.toThrow();
        assertValidKaTeXProse(f.watchOut.en, `${f.id}.watchOut.en`);
        assertValidKaTeXProse(f.watchOut.zh, `${f.id}.watchOut.zh`);
      }

      for (const s of tk.shortcuts) {
        assertValidKaTeXProse(s.title.en, `${s.id}.title.en`);
        assertValidKaTeXProse(s.title.zh, `${s.id}.title.zh`);
        assertValidKaTeXProse(s.tip.en, `${s.id}.tip.en`);
        assertValidKaTeXProse(s.tip.zh, `${s.id}.tip.zh`);
        if (s.exampleLatex) {
          expect(() =>
            katex.renderToString(s.exampleLatex!, { throwOnError: true, strict: 'warn' })
          ).not.toThrow();
        }
      }

      for (const c of tk.casioTips) {
        expect(c.keys.length).toBeGreaterThanOrEqual(2);
        assertValidKaTeXProse(c.title.en, `${c.id}.title.en`);
        assertValidKaTeXProse(c.title.zh, `${c.id}.title.zh`);
        assertValidKaTeXProse(c.tip.en, `${c.id}.tip.en`);
        assertValidKaTeXProse(c.tip.zh, `${c.id}.tip.zh`);
        if (c.exampleLatex) {
          expect(() =>
            katex.renderToString(c.exampleLatex!, { throwOnError: true, strict: 'warn' })
          ).not.toThrow();
        }
      }

      for (const g of tk.glossary) {
        expect(g.matchTerms.length).toBeGreaterThan(0);
        assertValidKaTeXProse(g.hint.en, `${g.id}.hint.en`);
        assertValidKaTeXProse(g.hint.zh, `${g.id}.hint.zh`);
      }

      const combined = JSON.stringify(tk).toLowerCase();
      for (const forbidden of NON_FOUNDATION_EXCLUSION_KEYWORDS) {
        expect(
          combined.includes(forbidden.toLowerCase()),
          `Non-Foundation keyword "${forbidden}" leaked into PAPER2_TOOLKIT.${node.id}`
        ).toBe(false);
      }
    }
  });
});
