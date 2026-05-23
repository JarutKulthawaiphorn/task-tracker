import "server-only";

// Thin server-side logger wrapper.
//
// Why: code review rules ban direct `console.*` calls in production code so we
// have a single seam to evolve later (log shipping, structured fields, sampling).
// For now this just delegates to the underlying console methods with a level tag
// — minimal-behavior-change refactor over raw console calls. Tests silence
// output so suites don't print noise from happy-path "error" branches.

type LogLevel = "info" | "warn" | "error" | "debug";

function emit(level: LogLevel, message: string, meta?: unknown): void {
  // Silence in unit test runs (Vitest sets NODE_ENV=test). Real failures are
  // asserted by tests; we don't want stderr noise from expected error paths.
  if (process.env.NODE_ENV === "test") return;

  const prefix = `[${level}]`;
  if (meta === undefined) {
    // eslint-disable-next-line no-console
    console[level](prefix, message);
  } else {
    // eslint-disable-next-line no-console
    console[level](prefix, message, meta);
  }
}

export const logger = {
  info(message: string, meta?: unknown): void {
    emit("info", message, meta);
  },
  warn(message: string, meta?: unknown): void {
    emit("warn", message, meta);
  },
  error(message: string, meta?: unknown): void {
    emit("error", message, meta);
  },
  debug(message: string, meta?: unknown): void {
    emit("debug", message, meta);
  },
};
