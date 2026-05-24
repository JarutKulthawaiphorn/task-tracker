import 'server-only';
import { logger } from '@/lib/logger';

export interface SendEmailOptions {
  to: string;
  subject: string;
  html: string;
  text: string;
  from?: string;
}

export type SendEmailResult =
  | { ok: true }
  | { ok: false; error: string };

const DEFAULT_FROM_CONSOLE = 'dev@local.dev';
const DEFAULT_FROM_RESEND = 'onboarding@resend.dev';

export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const provider = (process.env.EMAIL_PROVIDER ?? 'console').toLowerCase();

  switch (provider) {
    case 'console':
      return sendViaConsole(options);
    case 'resend':
      return sendViaResend(options);
    default:
      return { ok: false, error: `Unknown EMAIL_PROVIDER: "${provider}". Use "console" or "resend".` };
  }
}

async function sendViaConsole(options: SendEmailOptions): Promise<SendEmailResult> {
  const from = options.from ?? process.env.EMAIL_FROM ?? DEFAULT_FROM_CONSOLE;

  logger.info(
    [
      '[email:console] dev stub - email not actually sent',
      `from: ${from}`,
      `to: ${options.to}`,
      `subject: ${options.subject}`,
      'body omitted by console email provider',
    ].join('\n'),
  );

  return { ok: true };
}

async function sendViaResend(options: SendEmailOptions): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: 'RESEND_API_KEY is not set.' };
  }

  const from = options.from ?? process.env.EMAIL_FROM ?? DEFAULT_FROM_RESEND;
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: options.to,
      subject: options.subject,
      html: options.html,
      text: options.text,
    }),
  });

  if (!response.ok) {
    return { ok: false, error: `Resend request failed with ${response.status}.` };
  }

  return { ok: true };
}
