import "server-only";
import { auth } from "@/lib/auth";
import { unauthorized } from "@/lib/api/responses";

export type ApiAuthResult =
  | { ok: true; userId: string }
  | { ok: false; response: Response };

// Resolves the current session for an API route handler.
// On success returns the user id. On failure returns a 401 Response the
// handler can return directly.
export async function requireApiAuth(): Promise<ApiAuthResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return {
      ok: false,
      response: unauthorized(),
    };
  }
  return { ok: true, userId: session.user.id };
}
