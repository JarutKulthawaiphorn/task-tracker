import 'server-only';

// Base URL for links in outgoing emails. APP_URL is canonical; AUTH_URL
// (NextAuth's) is the fallback. Trailing slashes trimmed so we can append paths.
export function getAppUrl(): string {
  return (process.env.APP_URL ?? process.env.AUTH_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
}
