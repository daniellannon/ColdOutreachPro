import type { EmailSenderAdapter, ParsedInbound } from './types';

const INSTANTLY_API = 'https://api.instantly.ai/api/v2';

interface InstantlyInboundPayload {
  lead_email?: string;
  email?: string;
  thread_id?: string;
  message_id?: string;
  subject?: string;
  body?: string;
  reply_text?: string;
  timestamp?: string;
}

export const instantlySender: EmailSenderAdapter = {
  provider: 'instantly',
  async sendEmail(args) {
    if (!args.config.apiKey) throw new Error('Instantly apiKey required');
    if (!args.config.campaignId) throw new Error('Instantly campaignId required');
    const res = await fetch(`${INSTANTLY_API}/leads`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${args.config.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        campaign: args.config.campaignId,
        email: args.to.email,
        first_name: args.to.name?.split(' ')[0] ?? '',
        last_name: args.to.name?.split(' ').slice(1).join(' ') ?? '',
        personalization: args.body,
        custom_variables: {
          ai_subject: args.subject,
          cop_message_id: args.metadata.messageId,
        },
      }),
    });
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Instantly ${res.status}: ${text}`);
    }
    return {
      providerMessageId: args.metadata.messageId,
      providerThreadId: `inst_${args.metadata.prospectId}`,
    };
  },
  verifyWebhookSignature() {
    return true;
  },
  parseInboundWebhook(rawBody): ParsedInbound | null {
    try {
      const obj = JSON.parse(rawBody) as InstantlyInboundPayload;
      const from = obj.lead_email ?? obj.email;
      const body = obj.reply_text ?? obj.body;
      if (!from || !body) return null;
      return {
        providerThreadId: obj.thread_id ?? `inst_thread_${from}`,
        providerMessageId: obj.message_id ?? `inst_${Date.now().toString(36)}`,
        fromEmail: from,
        subject: obj.subject ?? '',
        body,
        receivedAt: obj.timestamp ?? new Date().toISOString(),
      };
    } catch {
      return null;
    }
  },
  async testConnection(config) {
    if (!config.apiKey) return { ok: false, error: 'apiKey missing' };
    const res = await fetch(`${INSTANTLY_API}/account`, {
      headers: { Authorization: `Bearer ${config.apiKey}` },
    });
    if (!res.ok) return { ok: false, error: `${res.status} ${res.statusText}` };
    return { ok: true };
  },
};
