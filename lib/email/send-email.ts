import 'server-only';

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

const DEFAULT_FROM = 'Taskr <noreply@notification.jarut-dev.com>';
const RESEND_EMAILS_ENDPOINT = 'https://api.resend.com/emails';
const RESEND_DEV_DOMAIN = 'resend.dev';
const RESEND_USER_AGENT = 'task-tracker/0.1.0';
const EMAIL_PROVIDERS = ['console', 'resend'] as const;

type EmailProvider = (typeof EMAIL_PROVIDERS)[number];

export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const provider = getEmailProvider();
  if (!provider) {
    return { ok: false, error: 'EMAIL_PROVIDER must be "console" or "resend".' };
  }

  if (provider === 'console') {
    console.info(
      [
        '[email:console] Email send skipped. Development email content follows.',
        `To: ${options.to}`,
        `From: ${options.from ?? process.env.EMAIL_FROM ?? DEFAULT_FROM}`,
        `Subject: ${options.subject}`,
        '',
        options.text,
      ].join('\n'),
    );
    return { ok: true };
  }

  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: 'RESEND_API_KEY is not set.' };
  }

  const from = options.from ?? process.env.EMAIL_FROM ?? DEFAULT_FROM;
  let response: Response;

  try {
    response = await fetch(RESEND_EMAILS_ENDPOINT, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'User-Agent': RESEND_USER_AGENT,
      },
      body: JSON.stringify({
        from,
        to: options.to,
        subject: options.subject,
        html: options.html,
        text: options.text,
      }),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'unknown network error';
    return { ok: false, error: `Could not reach Resend: ${message}` };
  }

  if (!response.ok) {
    const providerMessage = await readResendError(response);
    const resendDevHint = getResendDevHint(from);
    const details = [providerMessage, resendDevHint].filter(Boolean).join(' ');

    return {
      ok: false,
      error: details
        ? `Resend request failed with ${response.status}: ${details}`
        : `Resend request failed with ${response.status}.`,
    };
  }

  return { ok: true };
}

async function readResendError(response: Response): Promise<string> {
  try {
    const body = (await response.json()) as unknown;
    if (!isRecord(body)) return '';

    const message = body.message;
    if (typeof message === 'string') return message;

    const error = body.error;
    if (typeof error === 'string') return error;
  } catch {
    return '';
  }

  return '';
}

function getResendDevHint(from: string): string {
  const sender = from.match(/<([^>]+)>/)?.[1] ?? from;
  const domain = sender.split('@')[1]?.toLowerCase();

  if (domain !== RESEND_DEV_DOMAIN) return '';

  return 'The resend.dev sender is for testing and only delivers to the email address on the Resend account. Use EMAIL_FROM with a verified domain to email other users.';
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export function getEmailProvider(): EmailProvider | null {
  const rawProvider = process.env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (rawProvider) {
    return isEmailProvider(rawProvider) ? rawProvider : null;
  }

  return process.env.NODE_ENV === 'production' ? 'resend' : 'console';
}

export function isConsoleEmailMode(): boolean {
  return getEmailProvider() === 'console';
}

function isEmailProvider(value: string): value is EmailProvider {
  return EMAIL_PROVIDERS.includes(value as EmailProvider);
}
