import 'server-only';
import { randomBytes } from 'crypto';
import prisma from '@/lib/prisma';
import { hashPassword, verifyPassword } from '@/lib/password';
import { validatePassword } from '@/lib/validate-password';
import { sendEmail } from './send-email';
import { buildResetPasswordEmail } from './templates/reset-password';

const TOKEN_BYTES = 32;
const TOKEN_TTL_MS = 60 * 60 * 1000;

interface CreatedPasswordResetToken {
  id: string;
  token: string;
  expiresAt: Date;
}

export type PasswordResetRequestResult =
  | { ok: true; sent: boolean }
  | { ok: false; error: string };

export type PasswordResetTokenStatus =
  | { ok: true }
  | { ok: false; error: string };

export type ConsumePasswordResetResult =
  | { ok: true }
  | { ok: false; error: string };

export async function sendPasswordResetEmail(email: string): Promise<PasswordResetRequestResult> {
  const user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, name: true, email: true },
  });

  if (!user) {
    return { ok: true, sent: false };
  }

  const { id: tokenId, token, expiresAt } = await createPasswordResetToken(user.id);
  const resetUrl = `${getAppUrl()}/reset-password?token=${encodeURIComponent(token)}`;
  const content = buildResetPasswordEmail({
    name: user.name,
    resetUrl,
    expiresAt,
  });

  const result = await sendEmail({ to: user.email, ...content });
  if (!result.ok) {
    await prisma.passwordResetToken.delete({ where: { id: tokenId } }).catch(() => undefined);
    return { ok: false, error: result.error };
  }

  return { ok: true, sent: true };
}

export async function getPasswordResetTokenStatus(token: string): Promise<PasswordResetTokenStatus> {
  if (!token) {
    return { ok: false, error: 'This reset link is missing a token.' };
  }

  const record = await prisma.passwordResetToken.findUnique({
    where: { token },
    select: { id: true, expiresAt: true },
  });

  if (!record) {
    return { ok: false, error: 'Invalid or expired reset link.' };
  }

  if (record.expiresAt < new Date()) {
    await prisma.passwordResetToken.delete({ where: { id: record.id } });
    return { ok: false, error: 'This reset link has expired. Please request a new one.' };
  }

  return { ok: true };
}

export async function consumePasswordResetToken(
  token: string,
  newPassword: string,
): Promise<ConsumePasswordResetResult> {
  const passwordCheck = validatePassword(newPassword);
  if (!passwordCheck.ok) {
    return { ok: false, error: passwordCheck.error };
  }

  const record = await prisma.passwordResetToken.findUnique({
    where: { token },
    select: {
      id: true,
      userId: true,
      expiresAt: true,
      user: { select: { passwordHash: true } },
    },
  });

  if (!record) {
    return { ok: false, error: 'Invalid or expired reset link.' };
  }

  if (record.expiresAt < new Date()) {
    await prisma.passwordResetToken.delete({ where: { id: record.id } });
    return { ok: false, error: 'This reset link has expired. Please request a new one.' };
  }

  if (record.user.passwordHash) {
    const sameAsOld = await verifyPassword(newPassword, record.user.passwordHash);
    if (sameAsOld) {
      return { ok: false, error: 'New password must be different from the current password.' };
    }
  }

  const passwordHash = await hashPassword(newPassword);

  await prisma.$transaction([
    prisma.user.update({
      where: { id: record.userId },
      data: { passwordHash },
    }),
    prisma.passwordResetToken.deleteMany({ where: { userId: record.userId } }),
  ]);

  return { ok: true };
}

async function createPasswordResetToken(userId: string): Promise<CreatedPasswordResetToken> {
  const token = randomBytes(TOKEN_BYTES).toString('base64url');
  const expiresAt = new Date(Date.now() + TOKEN_TTL_MS);

  const [, created] = await prisma.$transaction([
    prisma.passwordResetToken.deleteMany({ where: { userId } }),
    prisma.passwordResetToken.create({
      data: { userId, token, expiresAt },
      select: { id: true, token: true, expiresAt: true },
    }),
  ]);

  return created;
}

function getAppUrl(): string {
  const url = process.env.APP_URL ?? 'http://localhost:3000';
  return url.replace(/\/+$/, '');
}
