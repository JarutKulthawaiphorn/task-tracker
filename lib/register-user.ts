import prisma from '@/lib/prisma';
import { hashPassword } from '@/lib/password';

export interface RegisterUserInput {
  name: string;
  email: string;
  password: string;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

export type RegisterUserResult =
  | { ok: true; user: RegisteredUser }
  | { ok: false; error: string; status: number };

// Creates a user account after validating shared registration rules.
export async function registerUser(input: RegisterUserInput): Promise<RegisterUserResult> {
  const name = input.name.trim();
  const email = input.email.trim();

  if (!name || !email || !input.password) {
    return { ok: false, error: 'name, email and password are required', status: 400 };
  }

  if (input.password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters.', status: 400 };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { ok: false, error: 'Email already in use', status: 409 };
  }

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: { name, email, passwordHash },
    select: { id: true, name: true, email: true, createdAt: true },
  });

  return { ok: true, user };
}
