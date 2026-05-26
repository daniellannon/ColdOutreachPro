import { dispatchAgent, type AgentRequest } from '../../src/server/anthropic';
import type { AgentId } from '../../src/types/playbook';

const VALID: AgentId[] = ['agent1', 'agent2', 'agent3', 'agent4', 'agent5'];

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }
  const url = new URL(req.url);
  const agent = url.pathname.split('/').pop() as AgentId;
  if (!VALID.includes(agent)) {
    return new Response(JSON.stringify({ error: `Unknown agent: ${agent}` }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' },
    });
  }
  try {
    const body = (await req.json()) as AgentRequest;
    const result = await dispatchAgent(agent, body);
    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : String(err) }),
      { status: 500, headers: { 'Content-Type': 'application/json' } },
    );
  }
}

export const config = { runtime: 'edge' };
