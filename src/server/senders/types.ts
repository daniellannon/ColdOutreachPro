export interface SenderConfig {
  apiKey: string;
  fromEmail: string;
  campaignId?: string;
}

export interface SendArgs {
  config: SenderConfig;
  to: { email: string; name?: string };
  subject: string;
  body: string;
  threadProviderId?: string;
  metadata: { workspaceId: string; prospectId: string; messageId: string };
}

export interface SendResult {
  providerMessageId: string;
  providerThreadId: string;
}

export interface ParsedInbound {
  providerThreadId: string;
  providerMessageId: string;
  fromEmail: string;
  subject: string;
  body: string;
  receivedAt: string;
}

export interface EmailSenderAdapter {
  provider: 'smartlead' | 'instantly' | 'stub';
  sendEmail(args: SendArgs): Promise<SendResult>;
  verifyWebhookSignature(req: { headers: Record<string, string>; rawBody: string }, secret: string): boolean;
  parseInboundWebhook(rawBody: string): ParsedInbound | null;
  testConnection(config: SenderConfig): Promise<{ ok: boolean; error?: string }>;
}
