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

const DEFAULT_FROM = 'onboarding@resend.dev';

export async function sendEmail(options: SendEmailOptions): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    return { ok: false, error: 'RESEND_API_KEY is not set.' };
  }

  const from = options.from ?? process.env.EMAIL_FROM ?? DEFAULT_FROM;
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
