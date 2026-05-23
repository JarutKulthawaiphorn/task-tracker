import { NextRequest } from 'next/server';
import { sendVerificationEmail } from '@/lib/email/verification';
import { registerUser } from '@/lib/register-user';
import { parseJsonBody } from '@/lib/api/parse-body';
import { created, serviceUnavailable, errorResponse } from '@/lib/api/responses';

interface RegisterRequestBody {
  name?: string;
  email?: string;
  password?: string;
}

// POST /api/auth/register creates a new user account.
export async function POST(request: NextRequest) {
  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const body = parsed.body as RegisterRequestBody;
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
    console.error(`[api/auth/register] verification email failed: ${emailResult.error}`);
    return serviceUnavailable('Account created, but we could not send the verification email. Please use resend.');
  }

  return created(result.user);
}
