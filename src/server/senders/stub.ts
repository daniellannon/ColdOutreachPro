import type { EmailSenderAdapter, ParsedInbound } from './types';

export const stubSender: EmailSenderAdapter = {
  provider: 'stub',
  async sendEmail(args) {
    const id = Math.random().toString(36).slice(2, 12);
    console.log('[STUB SEND]', {
      to: args.to.email,
      subject: args.subject,
      messageId: args.metadata.messageId,
    });
    return {
      providerMessageId: `stub_msg_${id}`,
      providerThreadId: args.threadProviderId ?? `stub_thread_${id}`,
    };
  },
  verifyWebhookSignature() {
    return true;
  },
  parseInboundWebhook(rawBody): ParsedInbound | null {
    try {
      const obj = JSON.parse(rawBody) as Partial<ParsedInbound>;
      if (!obj.providerThreadId || !obj.fromEmail) return null;
      return {
        providerThreadId: obj.providerThreadId,
        providerMessageId: obj.providerMessageId ?? `stub_in_${Date.now().toString(36)}`,
        fromEmail: obj.fromEmail,
        subject: obj.subject ?? '',
        body: obj.body ?? '',
        receivedAt: obj.receivedAt ?? new Date().toISOString(),
      };
    } catch {
      return null;
    }
  },
  async testConnection() {
    return { ok: true };
  },
};
