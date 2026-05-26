import type { EmailSenderAdapter } from './types';
import { stubSender } from './stub';
import { smartleadSender } from './smartlead';
import { instantlySender } from './instantly';

export const getSender = (provider: 'smartlead' | 'instantly' | 'stub'): EmailSenderAdapter => {
  switch (provider) {
    case 'smartlead':
      return smartleadSender;
    case 'instantly':
      return instantlySender;
    case 'stub':
      return stubSender;
    default:
      return stubSender;
  }
};

export type { EmailSenderAdapter, SenderConfig, SendArgs, SendResult, ParsedInbound } from './types';
