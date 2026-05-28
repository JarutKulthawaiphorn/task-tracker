import { NextRequest } from 'next/server';
import { z } from 'zod';
import { sendVerificationEmail } from '@/lib/email/verification';
import { registerUser } from '@/lib/register-user';
import { parseBodyWithSchema } from '@/lib/api/parse-body';
import { created, serviceUnavailable, errorResponse } from '@/lib/api/responses';
import { logger } from '@/lib/logger';

// registerUser performs its own field-level validation (required, format,
// length), so the schema here only narrows the shape to optional strings —
// the existing validation messages from registerUser are preserved.
const registerSchema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  password: z.string().optional(),
});

// POST /api/auth/register creates a new user account.
export async function POST(request: NextRequest) {
  const parsed = await parseBodyWithSchema(request, registerSchema);
  if (!parsed.ok) return parsed.response;
  const body = parsed.data;
  const result = await registerUser({
    name: body.name ?? '',
    email: body.email ?? '',
    password: body.password ?? '',
  });

  if (!result.ok) {
    return errorResponse(result.error, result.status);
  }

  const emailResult = await sendVerificationEmail(result.user.id, result.user.email, result.user.name);
  if (!emailResult.ok) {
    logger.error(`[api/auth/register] verification email failed: ${emailResult.error}`);
    return serviceUnavailable('Account created, but we could not send the verification email. Please use resend.');
  }

  return created(result.user);
}
