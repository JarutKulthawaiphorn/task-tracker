import "server-only";

/**
 * Parses a JSON body from an API Route Handler request.
 *
 * `request.json()` throws a `SyntaxError` when the body is missing, empty, or
 * not valid JSON (e.g. when a caller sends `Content-Type: text/plain`). An
 * uncaught throw inside a Route Handler surfaces as a 500 with a stack trace
 * instead of a clean client error.
 *
 * Usage:
 *   const parsed = await parseJsonBody(request);
 *   if (!parsed.ok) return parsed.response;
 *   const body = parsed.body as { foo: string };
 *
 * The body comes back as `unknown` — callers are responsible for narrowing or
 * validating its shape (e.g. with Zod, a type guard, or a cast paired with
 * runtime checks on individual fields).
 */
export type ParseJsonResult =
  | { ok: true; body: unknown }
  | { ok: false; response: Response };

export async function parseJsonBody(request: Request): Promise<ParseJsonResult> {
  try {
    const body = await request.json();
    return { ok: true, body };
  } catch {
    return {
      ok: false,
      response: Response.json(
        { error: "Invalid JSON body" },
        { status: 400 },
      ),
    };
  }
}
