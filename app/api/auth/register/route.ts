import { NextRequest } from 'next/server';
import { RegisterUser } from '@/lib/register-user';

interface RegisterRequestBody {
  name?: string;
  email?: string;
  password?: string;
}

// POST /api/auth/register creates a new user account.
export async function POST(request: NextRequest) {
  const body = (await request.json()) as RegisterRequestBody;
  const result = await RegisterUser({
    name: body.name ?? '',
    email: body.email ?? '',
    password: body.password ?? '',
  });

  if (!result.ok) {
    return Response.json({ error: result.error }, { status: result.status });
  }

  return Response.json(result.user, { status: 201 });
}
