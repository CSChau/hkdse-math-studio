import type { AiTutorConfig, SocraticTutorPayload } from '../types';
import { MISTAKE_MAP } from '../data/mistakeTaxonomy';
import {
  buildStrictTutorSystemPrompt,
  parseAndValidateTutorJson,
} from './katexJsonSchema';
import {
  getOfflineSocraticHint,
  type TutorRequestContext,
} from './offlineFallback';

function buildUserPrompt(ctx: TutorRequestContext): string {
  const { question, level, detectedMistakeCode, studentAnswer } = ctx;
  const mistakeInfo = detectedMistakeCode ? MISTAKE_MAP[detectedMistakeCode] : null;

  return JSON.stringify({
    requestedLevel: level,
    nodeId: question.nodeId,
    tier: question.tier,
    topic: question.topicTag,
    questionPrompt: question.prompt,
    studentAnswer: studentAnswer || '(no answer submitted yet)',
    detectedMistake: mistakeInfo
      ? { code: mistakeInfo.code, enLabel: mistakeInfo.enLabel, zhLabel: mistakeInfo.zhLabel }
      : null,
    canonicalAnswerLatex: level === 3 ? question.canonicalLatex : '[DO NOT REVEAL ON LEVEL 1 OR 2]',
    referenceStepsCount: question.workedSteps.length,
  });
}

async function fetchGeminiRawJson(
  config: AiTutorConfig,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const model = config.model.trim() || 'gemini-2.5-flash';
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(config.apiKey.trim())}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemPrompt }] },
      contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
      generationConfig: {
        temperature: 0.25,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini API HTTP ${response.status}`);
  }

  const data = (await response.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
}

async function fetchOpenAiCompatibleRawJson(
  config: AiTutorConfig,
  systemPrompt: string,
  userPrompt: string
): Promise<string> {
  const endpoint = config.endpoint.trim() || 'https://api.openai.com/v1/chat/completions';
  const model = config.model.trim() || 'gpt-4o-mini';

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${config.apiKey.trim()}`,
    },
    body: JSON.stringify({
      model,
      temperature: 0.25,
      response_format: { type: 'json_object' },
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`LLM API HTTP ${response.status}`);
  }

  const data = (await response.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  return data.choices?.[0]?.message?.content ?? '';
}

/**
 * Pluggable Socratic Tutor Client:
 * - Uses deterministic offline Socratic tutor by default when no API key is configured.
 * - When an optional Gemini or OpenAI-compatible API key is provided, requests JSON
 *   matching the strict double-escaped KaTeX schema and automatically falls back offline
 *   if the network fails or the LLM violates KaTeX escaping rules.
 */
export async function requestSocraticHint(
  ctx: TutorRequestContext,
  aiConfig: AiTutorConfig
): Promise<SocraticTutorPayload> {
  if (!aiConfig.enabled || !aiConfig.apiKey.trim()) {
    return getOfflineSocraticHint(ctx);
  }

  const systemPrompt = buildStrictTutorSystemPrompt();
  const userPrompt = buildUserPrompt(ctx);

  try {
    const rawText =
      aiConfig.provider === 'gemini'
        ? await fetchGeminiRawJson(aiConfig, systemPrompt, userPrompt)
        : await fetchOpenAiCompatibleRawJson(aiConfig, systemPrompt, userPrompt);

    const validated = parseAndValidateTutorJson(rawText, ctx.level);
    if (validated.ok && validated.payload) {
      return validated.payload;
    }

    return getOfflineSocraticHint(
      ctx,
      `AI response rejected by KaTeX JSON schema (${validated.error}); switched to offline tutor.`
    );
  } catch (err) {
    return getOfflineSocraticHint(
      ctx,
      `External AI unreachable (${(err as Error).message}); switched to offline tutor.`
    );
  }
}
