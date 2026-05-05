import 'server-only';

export function isEmailVerificationRequired(): boolean {
  return process.env.AUTH_REQUIRE_EMAIL_VERIFICATION === 'true';
}
