import type { QuestionFormat, QuestionSpec, SkillNodeId, Tier } from '../types';
import type { Rng } from './mathUtils';
import { generateIndicesSubjectQuestion } from './generators/indicesSubject';
import { generateFactorizationPercentQuestion } from './generators/factorizationPercent';
import { generateQuadraticEquationsQuestion } from './generators/quadraticEquations';
import { generateFunctionsGraphsQuestion } from './generators/functionsGraphs';
import { generatePolynomialsQuestion } from './generators/polynomials';
import { generateVariationsQuestion } from './generators/variations';
import { generateCoordinateGeometryQuestion } from './generators/coordinateGeometry';
import { generateInequalitiesQuestion } from './generators/inequalities';
import { generateDragDropQuestion } from './dragDropGenerator';

const MAX_RETRIES = 40;

/**
 * Generates a raw parameterized question for the specified HKDSE Foundation node and tier.
 */
export function generateRawQuestion(
  nodeId: SkillNodeId,
  tier: Tier,
  format: QuestionFormat,
  rng: Rng = Math.random
): QuestionSpec {
  if (format === 'drag_drop') {
    return generateDragDropQuestion(nodeId, tier, rng);
  }
  switch (nodeId) {
    case 'indices_subject':
      return generateIndicesSubjectQuestion(tier, format, rng);
    case 'factorization_percent':
      return generateFactorizationPercentQuestion(tier, format, rng);
    case 'quadratic_equations':
      return generateQuadraticEquationsQuestion(tier, format, rng);
    case 'functions_graphs':
      return generateFunctionsGraphsQuestion(tier, format, rng);
    case 'polynomials':
      return generatePolynomialsQuestion(tier, format, rng);
    case 'variations':
      return generateVariationsQuestion(tier, format, rng);
    case 'coordinate_geometry':
      return generateCoordinateGeometryQuestion(tier, format, rng);
    case 'inequalities':
      return generateInequalitiesQuestion(tier, format, rng);
  }
}

/**
 * Session-scoped anti-repetition engine tracking recently seen question seedKeys
 * so students never receive identical repeated problems back-to-back or within a session window.
 */
export class QuestionSessionEngine {
  private seenSeeds: Set<string> = new Set();
  private lastTemplateByNode: Map<string, string> = new Map();
  private readonly maxHistory: number;

  constructor(maxHistory = 120) {
    this.maxHistory = maxHistory;
  }

  public nextQuestion(
    nodeId: SkillNodeId,
    tier: Tier,
    format: QuestionFormat,
    rng: Rng = Math.random
  ): QuestionSpec {
    const nodeTierKey = `${nodeId}:${tier}`;
    const lastTemplate = this.lastTemplateByNode.get(nodeTierKey);

    let fallbackCandidate: QuestionSpec | null = null;

    for (let attempt = 0; attempt < MAX_RETRIES; attempt++) {
      const candidate = generateRawQuestion(nodeId, tier, format, rng);
      const isFreshSeed = !this.seenSeeds.has(candidate.seedKey);
      const isDifferentTemplate = !lastTemplate || candidate.templateId !== lastTemplate;

      if (isFreshSeed && (isDifferentTemplate || attempt >= 10)) {
        this.recordSeen(nodeTierKey, candidate);
        return candidate;
      }

      if (isFreshSeed && !fallbackCandidate) {
        fallbackCandidate = candidate;
      }
    }

    // If all seeds in a compact parameter pool were exhausted, trim oldest half and emit a fresh one
    const chosen = fallbackCandidate ?? generateRawQuestion(nodeId, tier, format, rng);
    this.recordSeen(nodeTierKey, chosen);
    return chosen;
  }

  private recordSeen(nodeTierKey: string, q: QuestionSpec): void {
    this.seenSeeds.add(q.seedKey);
    this.lastTemplateByNode.set(nodeTierKey, q.templateId);

    if (this.seenSeeds.size > this.maxHistory) {
      const arr = Array.from(this.seenSeeds);
      this.seenSeeds = new Set(arr.slice(Math.floor(arr.length / 2)));
    }
  }

  public getSeenCount(): number {
    return this.seenSeeds.size;
  }

  public reset(): void {
    this.seenSeeds.clear();
    this.lastTemplateByNode.clear();
  }
}

export const sharedQuestionEngine = new QuestionSessionEngine();
