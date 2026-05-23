import "server-only";
import type { ZodType } from "zod";
import { badRequest } from "@/lib/api/responses";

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
 * runtime checks on individual fields). Prefer `parseBodyWithSchema` for
 * Zod-validated routes.
 */
export type ParseJsonResult =
  | { ok: true; body: unknown }
  | { ok: false; response: Response };

export type ParseSchemaResult<T> =
  | { ok: true; data: T }
  | { ok: false; response: Response };

export async function parseJsonBody(request: Request): Promise<ParseJsonResult> {
  try {
    const body = await request.json();
    return { ok: true, body };
  } catch {
    return {
      ok: false,
      response: badRequest("Invalid JSON body"),
    };
  }
}

/**
 * Parses and validates a JSON body against a Zod schema in one call.
 *
 * On success, returns the parsed (and type-narrowed) data. On failure, returns
 * a 400 response with either:
 *  - `Invalid JSON body` for malformed JSON, or
 *  - a field-prefixed Zod issue message (e.g. `name: Too small: ...`).
 */
export async function parseBodyWithSchema<T>(
  request: Request,
  schema: ZodType<T>,
): Promise<ParseSchemaResult<T>> {
  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return { ok: false, response: parsed.response };

  const result = schema.safeParse(parsed.body);
  if (!result.success) {
    const issue = result.error.issues[0];
    const path = issue.path.join(".");
    const message = path ? `${path}: ${issue.message}` : issue.message;
    return { ok: false, response: badRequest(message) };
  }
  return { ok: true, data: result.data };
}
