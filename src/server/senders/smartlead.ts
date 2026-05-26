import type { EmailSenderAdapter, ParsedInbound } from './types';

const SMARTLEAD_API = 'https://server.smartlead.ai/api/v1';

interface SmartleadInboundPayload {
  campaign_id?: number;
  lead_email: string;
  message_id?: string;
  thread_id?: string;
  subject?: string;
  reply_body?: string;
  received_at?: string;
}

export const smartleadSender: EmailSenderAdapter = {
  provider: 'smartlead',
  async sendEmail(args) {
    if (!args.config.apiKey) throw new Error('Smartlead apiKey required');
    if (!args.config.campaignId) throw new Error('Smartlead campaignId required');
    // Smartlead's "Add lead and send" pattern: add the lead to the campaign and let
    // their cadence engine send. For a true on-demand send the user must use Smartlead's
    // single-send endpoint (requires an account-level setting). Here we add-to-campaign.
    const res = await fetch(
      `${SMARTLEAD_API}/campaigns/${args.config.campaignId}/leads?api_key=${args.config.apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          lead_list: [
            {
              email: args.to.email,
              first_name: args.to.name?.split(' ')[0] ?? '',
              last_name: args.to.name?.split(' ').slice(1).join(' ') ?? '',
              custom_fields: {
                ai_subject: args.subject,
                ai_body: args.body,
                cop_message_id: args.metadata.messageId,
              },
            },
          ],
        }),
      },
    );
    if (!res.ok) {
      const text = await res.text();
      throw new Error(`Smartlead ${res.status}: ${text}`);
    }
    const json = (await res.json()) as { upload_count?: number };
    return {
      providerMessageId: args.metadata.messageId,
      providerThreadId: `sl_${args.metadata.prospectId}_${json.upload_count ?? 0}`,
    };
  },
  verifyWebhookSignature() {
    // Smartlead webhooks do not include a signed signature in their public docs;
    // recommended verification is via a shared secret query-param or IP allowlist.
    // We accept any payload here — production should add allowlisting at the edge.
    return true;
  },
  parseInboundWebhook(rawBody): ParsedInbound | null {
    try {
      const obj = JSON.parse(rawBody) as SmartleadInboundPayload;
      if (!obj.lead_email || !obj.reply_body) return null;
      return {
        providerThreadId: obj.thread_id ?? `sl_thread_${obj.lead_email}`,
        providerMessageId: obj.message_id ?? `sl_${Date.now().toString(36)}`,
        fromEmail: obj.lead_email,
        subject: obj.subject ?? '',
        body: obj.reply_body,
        receivedAt: obj.received_at ?? new Date().toISOString(),
      };
    } catch {
      return null;
    }
  },
  async testConnection(config) {
    if (!config.apiKey) return { ok: false, error: 'apiKey missing' };
    const res = await fetch(`${SMARTLEAD_API}/campaigns?api_key=${config.apiKey}`);
    if (!res.ok) return { ok: false, error: `${res.status} ${res.statusText}` };
    return { ok: true };
  },
};
