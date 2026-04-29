import { createHash } from 'crypto';
import bcrypt from 'bcryptjs';

const BCRYPT_ROUNDS = 12;

// bcrypt silently truncates input past 72 bytes, so two long passphrases that
// share the first 72 bytes would be equivalent. Pre-hashing with SHA-256 and
// base64-encoding gives bcrypt a fixed 44-char input and lets us safely accept
// long passphrases.
function preHash(password: string): string {
  return createHash('sha256').update(password, 'utf8').digest('base64');
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(preHash(password), BCRYPT_ROUNDS);
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  if (!stored) return false;
  return bcrypt.compare(preHash(password), stored);
}
