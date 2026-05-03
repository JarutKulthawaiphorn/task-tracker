interface VerifyEmailTemplateInput {
  name: string;
  verifyUrl: string;
  expiresAt: Date;
}

export function buildVerifyEmailTemplate({
  name,
  verifyUrl,
  expiresAt,
}: VerifyEmailTemplateInput) {
  const safeName = escapeHtml(name);
  const safeUrl = escapeHtml(verifyUrl);
  const expiryLabel = expiresAt.toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return {
    subject: 'Verify your Taskr email',
    text: [
      `Hi ${name},`,
      '',
      'Verify your email address to finish setting up your Taskr account:',
      verifyUrl,
      '',
      `This link expires on ${expiryLabel}.`,
      'If you did not create this account, you can ignore this email.',
    ].join('\n'),
    html: [
      `<p>Hi ${safeName},</p>`,
      '<p>Verify your email address to finish setting up your Taskr account.</p>',
      `<p><a href="${safeUrl}">Verify email</a></p>`,
      `<p>If the button does not work, open this link:</p>`,
      `<p><a href="${safeUrl}">${safeUrl}</a></p>`,
      `<p>This link expires on ${escapeHtml(expiryLabel)}.</p>`,
      '<p>If you did not create this account, you can ignore this email.</p>',
    ].join(''),
  };
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
