import "server-only";

// JSON success helpers
export function ok<T>(data: T): Response {
  return Response.json(data);
}

export function created<T>(data: T): Response {
  return Response.json(data, { status: 201 });
}

export function noContent(): Response {
  return new Response(null, { status: 204 });
}

// JSON error helpers (preserve existing `{ error: "..." }` shape)
export function unauthorized(): Response {
  return Response.json({ error: "Unauthorized" }, { status: 401 });
}

export function forbidden(message = "Forbidden"): Response {
  return Response.json({ error: message }, { status: 403 });
}

export function notFound(message = "Not found"): Response {
  return Response.json({ error: message }, { status: 404 });
}

export function badRequest(message: string): Response {
  return Response.json({ error: message }, { status: 400 });
}

export function conflict(message: string): Response {
  return Response.json({ error: message }, { status: 409 });
}

export function serviceUnavailable(message: string): Response {
  return Response.json({ error: message }, { status: 503 });
}

// Escape hatch for dynamic status codes (e.g., result.status from a service).
export function errorResponse(message: string, status: number): Response {
  return Response.json({ error: message }, { status });
}
