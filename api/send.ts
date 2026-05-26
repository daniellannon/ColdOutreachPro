import { getSender } from '../src/server/senders';

interface SendRequest {
  provider?: 'smartlead' | 'instantly' | 'stub';
  config?: {
    apiKey: string;
    fromEmail: string;
    campaignId?: string;
  };
  to: { email: string; name?: string };
  subject: string;
  body: string;
  threadProviderId?: string;
  metadata: { workspaceId: string; prospectId: string; messageId: string };
}

export default async function handler(req: Request): Promise<Response> {
  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }
  try {
    const body = (await req.json()) as SendRequest;
    const provider = body.provider ?? 'stub';
    const sender = getSender(provider);
    if (!body.config && provider !== 'stub') {
      return new Response(JSON.stringify({ error: 'config required for non-stub providers' }), {
        status: 400,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    const result = await sender.sendEmail({
      config: body.config ?? { apiKey: '', fromEmail: '' },
      to: body.to,
      subject: body.subject,
      body: body.body,
      threadProviderId: body.threadProviderId,
      metadata: body.metadata,
    });
    return new Response(JSON.stringify({ ...result, source: provider }), {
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
