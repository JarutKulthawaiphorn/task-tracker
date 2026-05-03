import 'server-only';

import { randomBytes } from 'crypto';
import prisma from '@/lib/prisma';
import { sendEmail, type SendEmailResult } from '@/lib/email/send-email';
import { buildVerifyEmailTemplate } from '@/lib/email/templates/verify-email';

const TOKEN_BYTES = 32;
const TOKEN_TTL_HOURS = 24;

export type VerificationResult =
  | { ok: true; userId: string }
  | { ok: false; error: string };

export async function sendVerificationEmail(
  userId: string,
  email: string,
  name: string,
): Promise<SendEmailResult> {
  const { token, expiresAt } = await createVerificationToken(userId);
  const verifyUrl = `${getAppUrl()}/verify?token=${encodeURIComponent(token)}`;
  const message = buildVerifyEmailTemplate({ name, verifyUrl, expiresAt });

  const result = await sendEmail({
    to: email,
    subject: message.subject,
    html: message.html,
    text: message.text,
  });

  if (!result.ok) {
    await prisma.emailVerificationToken.deleteMany({ where: { token } }).catch(() => undefined);
  }

  return result;
}

export async function consumeVerificationToken(token: string): Promise<VerificationResult> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    return { ok: false, error: 'This verification link is missing a token.' };
  }

  const record = await prisma.emailVerificationToken.findUnique({
    where: { token: cleanToken },
    select: { id: true, userId: true, expiresAt: true },
  });

  if (!record) {
    return { ok: false, error: 'This verification link is invalid or has already been used.' };
  }

  if (record.expiresAt <= new Date()) {
    await prisma.emailVerificationToken.delete({ where: { id: record.id } }).catch(() => undefined);
    return { ok: false, error: 'This verification link has expired.' };
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { emailVerified: new Date() },
      select: { id: true },
    }),
    prisma.emailVerificationToken.delete({ where: { id: record.id } }),
  ]);

  return { ok: true, userId: record.userId };
}

async function createVerificationToken(userId: string) {
  const token = randomBytes(TOKEN_BYTES).toString('base64url');
  const expiresAt = new Date(Date.now() + TOKEN_TTL_HOURS * 60 * 60 * 1000);

  return prisma.$transaction(async (tx) => {
    await tx.emailVerificationToken.deleteMany({ where: { userId } });
    return tx.emailVerificationToken.create({
      data: { userId, token, expiresAt },
      select: { token: true, expiresAt: true },
    });
  });
}

function getAppUrl(): string {
  return (process.env.APP_URL ?? process.env.AUTH_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
}
