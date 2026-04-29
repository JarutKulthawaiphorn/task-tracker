import prisma from '@/lib/prisma';
import { hashPassword, verifyPassword } from '@/lib/password';
import { validatePassword } from '@/lib/validate-password';

export type PasswordMutationResult =
  | { ok: true }
  | { ok: false; error: string; status: number };

export interface SetPasswordInput {
  userId: string;
  newPassword: string;
  confirmPassword: string;
}

export interface ChangePasswordInput {
  userId: string;
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// First-time password setup for users who signed up via Google (no password yet).
export async function setPassword(input: SetPasswordInput): Promise<PasswordMutationResult> {
  if (input.newPassword !== input.confirmPassword) {
    return { ok: false, error: 'New password and confirmation do not match.', status: 400 };
  }

  const check = validatePassword(input.newPassword);
  if (!check.ok) {
    return { ok: false, error: check.error, status: 400 };
  }

  const user = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { passwordHash: true },
  });

  if (!user) {
    return { ok: false, error: 'User not found.', status: 404 };
  }

  if (user.passwordHash) {
    return { ok: false, error: 'Password already set. Try refreshing the page to change your password.', status: 409 };
  }

  const passwordHash = await hashPassword(input.newPassword);
  await prisma.user.update({
    where: { id: input.userId },
    data: { passwordHash },
  });

  return { ok: true };
}

// Change password for users who already have one. Requires current password.
export async function changePassword(input: ChangePasswordInput): Promise<PasswordMutationResult> {
  if (input.newPassword !== input.confirmPassword) {
    return { ok: false, error: 'New password and confirmation do not match.', status: 400 };
  }

  const check = validatePassword(input.newPassword);
  if (!check.ok) {
    return { ok: false, error: check.error, status: 400 };
  }

  const user = await prisma.user.findUnique({
    where: { id: input.userId },
    select: { passwordHash: true },
  });

  if (!user || !user.passwordHash) {
    return { ok: false, error: 'No password set on this account.', status: 404 };
  }

  const currentValid = await verifyPassword(input.currentPassword, user.passwordHash);
  if (!currentValid) {
    return { ok: false, error: 'Current password is incorrect.', status: 400 };
  }

  const sameAsOld = await verifyPassword(input.newPassword, user.passwordHash);
  if (sameAsOld) {
    return { ok: false, error: 'New password must be different from the current password.', status: 400 };
  }

  const passwordHash = await hashPassword(input.newPassword);
  await prisma.user.update({
    where: { id: input.userId },
    data: { passwordHash },
  });

  return { ok: true };
}
