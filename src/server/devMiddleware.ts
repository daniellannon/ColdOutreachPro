import type { Plugin } from 'vite';
import { dispatchAgent, type AgentRequest } from './anthropic';
import type { AgentId } from '../types/playbook';

const readBody = async (req: { on: (event: string, cb: (chunk: unknown) => void) => void }): Promise<string> =>
  new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    req.on('data', (chunk: unknown) => chunks.push(chunk as Buffer));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', (err: unknown) => reject(err));
  });

const VALID_AGENTS: AgentId[] = ['agent1', 'agent2', 'agent3', 'agent4', 'agent5'];

export const apiDevPlugin = (): Plugin => ({
  name: 'cold-outreach-pro-api-dev',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      if (!req.url?.startsWith('/api/agents/')) return next();
      if (req.method !== 'POST') {
        res.statusCode = 405;
        res.end('Method Not Allowed');
        return;
      }
      const agent = req.url.split('/').pop() as AgentId;
      if (!VALID_AGENTS.includes(agent)) {
        res.statusCode = 404;
        res.end(JSON.stringify({ error: `Unknown agent: ${agent}` }));
        return;
      }
      try {
        const body = await readBody(req);
        const parsed = JSON.parse(body) as AgentRequest;
        const result = await dispatchAgent(agent, parsed);
        res.setHeader('Content-Type', 'application/json');
        res.end(JSON.stringify(result));
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
      }
    });

    server.middlewares.use(async (req, res, next) => {
      if (req.url !== '/api/send') return next();
      if (req.method !== 'POST') {
        res.statusCode = 405;
        res.end('Method Not Allowed');
        return;
      }
      try {
        const body = await readBody(req);
        const parsed = JSON.parse(body) as { to: string; subject: string; body: string };
        // Stub sender: log and return fake provider IDs
        console.log('[STUB SEND]', parsed);
        res.setHeader('Content-Type', 'application/json');
        res.end(
          JSON.stringify({
            providerMessageId: `stub_${Date.now().toString(36)}`,
            providerThreadId: `stub_thread_${Date.now().toString(36)}`,
            source: 'stub',
          }),
        );
      } catch (err) {
        res.statusCode = 500;
        res.end(JSON.stringify({ error: err instanceof Error ? err.message : String(err) }));
      }
    });
  },
});
