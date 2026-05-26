import type { AgentId, Playbook } from '../types/playbook';
import type { ColdEmailOutput, ObjectionClassification, Prospect, ResearchDossier } from '../types';
import {
  agent1Prompt,
  agent2Prompt,
  agent3Prompt,
  agent5Prompt,
  type ReplyContext,
} from '../lib/agents/prompts';
import { mockAgent1, mockAgent2, mockAgent3, mockAgent5 } from '../lib/agents/mocks';

const ANTHROPIC_API = 'https://api.anthropic.com/v1/messages';
const SONNET = 'claude-sonnet-4-6';
const HAIKU = 'claude-haiku-4-5-20251001';

interface AnthropicResponse {
  content: Array<{ type: string; text?: string }>;
  usage?: {
    input_tokens?: number;
    output_tokens?: number;
    cache_read_input_tokens?: number;
    cache_creation_input_tokens?: number;
  };
}

const callAnthropic = async (
  apiKey: string,
  model: string,
  system: { type: 'text'; text: string; cache_control?: { type: 'ephemeral' } }[],
  userText: string,
): Promise<AnthropicResponse> => {
  const res = await fetch(ANTHROPIC_API, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model,
      max_tokens: 2048,
      system,
      messages: [{ role: 'user', content: [{ type: 'text', text: userText }] }],
    }),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Anthropic ${res.status}: ${text}`);
  }
  return (await res.json()) as AnthropicResponse;
};

const extractJSON = <T>(raw: string): T => {
  const trimmed = raw.trim();
  const firstBrace = trimmed.indexOf('{');
  const lastBrace = trimmed.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1) throw new Error('No JSON object in model response');
  const slice = trimmed.slice(firstBrace, lastBrace + 1);
  return JSON.parse(slice) as T;
};

export interface AgentRequest {
  playbook: Playbook;
  prospect: Prospect;
  ctx?: ReplyContext;
}

export interface AgentResult<T> {
  output: T;
  source: 'live' | 'mock';
  raw?: unknown;
  usage?: AnthropicResponse['usage'];
}

const getApiKey = (): string | null => {
  const key = process.env.ANTHROPIC_API_KEY;
  return key && key.length > 10 ? key : null;
};

export const handleAgent1 = async (req: AgentRequest): Promise<AgentResult<ResearchDossier>> => {
  const apiKey = getApiKey();
  if (!apiKey) return { output: mockAgent1(req.playbook, req.prospect), source: 'mock' };
  const { system, user } = agent1Prompt(req.playbook, req.prospect);
  const resp = await callAnthropic(
    apiKey,
    SONNET,
    [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    user,
  );
  const text = resp.content.find((c) => c.type === 'text')?.text ?? '';
  const parsed = extractJSON<{
    snapshot: ResearchDossier['snapshot'];
    triggers: ResearchDossier['triggers'];
    stack: ResearchDossier['stack'];
    pains: string[];
    hooks: ResearchDossier['hooks'];
    score: number;
    score_reasoning: string;
    sources: ResearchDossier['sources'];
  }>(text);
  return {
    output: {
      snapshot: parsed.snapshot,
      triggers: parsed.triggers,
      stack: parsed.stack,
      pains: parsed.pains,
      hooks: parsed.hooks,
      score: parsed.score,
      scoreReasoning: parsed.score_reasoning,
      sources: parsed.sources,
    },
    source: 'live',
    raw: parsed,
    usage: resp.usage,
  };
};

export const handleAgent2 = async (req: AgentRequest): Promise<AgentResult<ColdEmailOutput>> => {
  const apiKey = getApiKey();
  if (!apiKey) return { output: mockAgent2(req.playbook, req.prospect), source: 'mock' };
  const { system, user } = agent2Prompt(req.playbook, req.prospect);
  const resp = await callAnthropic(
    apiKey,
    SONNET,
    [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    user,
  );
  const text = resp.content.find((c) => c.type === 'text')?.text ?? '';
  const parsed = extractJSON<ColdEmailOutput>(text);
  return { output: parsed, source: 'live', raw: parsed, usage: resp.usage };
};

export const handleAgent3 = async (req: AgentRequest): Promise<AgentResult<{
  connectionRequest: string;
  day3DM: string;
  day7DM: string;
  backupDM: string;
}>> => {
  const apiKey = getApiKey();
  if (!apiKey) return { output: mockAgent3(req.playbook, req.prospect), source: 'mock' };
  const { system, user } = agent3Prompt(req.playbook, req.prospect);
  const resp = await callAnthropic(
    apiKey,
    SONNET,
    [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    user,
  );
  const text = resp.content.find((c) => c.type === 'text')?.text ?? '';
  const parsed = extractJSON<{
    connectionRequest: string;
    day3DM: string;
    day7DM: string;
    backupDM: string;
  }>(text);
  return { output: parsed, source: 'live', raw: parsed, usage: resp.usage };
};

export const handleAgent5 = async (req: AgentRequest): Promise<AgentResult<ObjectionClassification>> => {
  if (!req.ctx) throw new Error('Agent 5 requires reply context');
  const apiKey = getApiKey();
  if (!apiKey) {
    return {
      output: mockAgent5(req.playbook, req.prospect, req.ctx.latestInbound),
      source: 'mock',
    };
  }
  const { system, user } = agent5Prompt(req.playbook, req.prospect, req.ctx);
  const resp = await callAnthropic(
    apiKey,
    HAIKU,
    [{ type: 'text', text: system, cache_control: { type: 'ephemeral' } }],
    user,
  );
  const text = resp.content.find((c) => c.type === 'text')?.text ?? '';
  const parsed = extractJSON<{
    intent: ObjectionClassification['intent'];
    confidence: number;
    reasoning: string;
    suggestedBranch: string;
    draftResponse: string;
    handoffRequired: boolean;
  }>(text);
  return { output: parsed, source: 'live', raw: parsed, usage: resp.usage };
};

export const dispatchAgent = async (
  agent: AgentId,
  req: AgentRequest,
): Promise<AgentResult<unknown>> => {
  switch (agent) {
    case 'agent1':
      return handleAgent1(req);
    case 'agent2':
      return handleAgent2(req);
    case 'agent3':
      return handleAgent3(req);
    case 'agent5':
      return handleAgent5(req);
    case 'agent4':
      throw new Error('Agent 4 (sequencing) is v2 — not implemented yet');
    default:
      throw new Error(`Unknown agent: ${agent}`);
  }
};
