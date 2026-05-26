import { getSender } from '../../src/server/senders';

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }
  const url = new URL(req.url);
  const provider = url.pathname.split('/').pop() as 'smartlead' | 'instantly' | 'stub';
  if (!['smartlead', 'instantly', 'stub'].includes(provider)) {
    return new Response('Unknown provider', { status: 404 });
  }
  const rawBody = await req.text();
  const sender = getSender(provider);
  const parsed = sender.parseInboundWebhook(rawBody);
  if (!parsed) {
    return new Response(JSON.stringify({ ignored: true, reason: 'not_an_inbound_reply' }), {
      headers: { 'Content-Type': 'application/json' },
    });
  }
  // v1: just acknowledge — v2 will resolve workspace, run Agent 5, write to messages table.
  return new Response(JSON.stringify({ ok: true, parsed }), {
    headers: { 'Content-Type': 'application/json' },
  });
}

export const config = { runtime: 'edge' };
