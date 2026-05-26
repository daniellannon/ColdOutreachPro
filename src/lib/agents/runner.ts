import type { AgentId, Playbook } from '../../types/playbook';
import type { ColdEmailOutput, ObjectionClassification, Prospect, ResearchDossier } from '../../types';
import { agent1Prompt, agent2Prompt, agent3Prompt, agent5Prompt, type PromptParts, type ReplyContext } from './prompts';

export interface RunResult<T> {
  agent: AgentId;
  prompt: PromptParts;
  output: T;
  source: 'live' | 'mock';
  raw?: unknown;
}

const postAgent = async <T>(agent: AgentId, body: unknown): Promise<{ output: T; source: 'live' | 'mock'; raw?: unknown }> => {
  const res = await fetch(`/api/agents/${agent}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Agent ${agent} failed: ${res.status} ${text}`);
  }
  const json = (await res.json()) as { output: T; source: 'live' | 'mock'; raw?: unknown };
  return json;
};

export const runAgent1 = async (
  playbook: Playbook,
  prospect: Prospect,
): Promise<RunResult<ResearchDossier>> => {
  const prompt = agent1Prompt(playbook, prospect);
  const { output, source, raw } = await postAgent<ResearchDossier>('agent1', { playbook, prospect });
  return { agent: 'agent1', prompt, output, source, raw };
};

export const runAgent2 = async (
  playbook: Playbook,
  prospect: Prospect,
): Promise<RunResult<ColdEmailOutput>> => {
  const prompt = agent2Prompt(playbook, prospect);
  const { output, source, raw } = await postAgent<ColdEmailOutput>('agent2', { playbook, prospect });
  return { agent: 'agent2', prompt, output, source, raw };
};

export const runAgent3 = async (
  playbook: Playbook,
  prospect: Prospect,
): Promise<RunResult<{ connectionRequest: string; day3DM: string; day7DM: string; backupDM: string }>> => {
  const prompt = agent3Prompt(playbook, prospect);
  const { output, source, raw } = await postAgent<{
    connectionRequest: string;
    day3DM: string;
    day7DM: string;
    backupDM: string;
  }>('agent3', { playbook, prospect });
  return { agent: 'agent3', prompt, output, source, raw };
};

export const runAgent5 = async (
  playbook: Playbook,
  prospect: Prospect,
  ctx: ReplyContext,
): Promise<RunResult<ObjectionClassification>> => {
  const prompt = agent5Prompt(playbook, prospect, ctx);
  const { output, source, raw } = await postAgent<ObjectionClassification>('agent5', { playbook, prospect, ctx });
  return { agent: 'agent5', prompt, output, source, raw };
};
