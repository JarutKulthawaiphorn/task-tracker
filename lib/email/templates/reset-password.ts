import 'server-only';

export interface ResetPasswordEmailInput {
  name: string;
  resetUrl: string;
  expiresAt: Date;
}

export interface EmailContent {
  subject: string;
  text: string;
  html: string;
}

export function buildResetPasswordEmail({
  name,
  resetUrl,
  expiresAt,
}: ResetPasswordEmailInput): EmailContent {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(resetUrl);
  const expiresPretty = expiresAt.toLocaleString();

  const subject = 'Reset your Taskr password';

  const text = [
    `Hi ${name},`,
    '',
    'Use the link below to reset your Taskr password:',
    resetUrl,
    '',
    `This link expires in 1 hour (at ${expiresPretty}).`,
    '',
    "If you didn't ask for this, you can ignore this email. Your password will stay the same.",
    '',
    '- Taskr',
  ].join('\n');

  const html = [
    `<p>Hi ${safeName},</p>`,
    '<p>Use the link below to reset your Taskr password:</p>',
    `<p><a href="${safeUrl}">${safeUrl}</a></p>`,
    `<p>This link expires in 1 hour (at ${escapeHtml(expiresPretty)}).</p>`,
    "<p>If you didn't ask for this, you can ignore this email. Your password will stay the same.</p>",
    '<p>- Taskr</p>',
  ].join('\n');

  return { subject, text, html };
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}
