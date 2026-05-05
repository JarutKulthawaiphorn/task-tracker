import "server-only";

import type { TaskPriority, TaskStatus } from "@/lib/generated/prisma/client";

export const TASK_TITLE_MAX_LENGTH = 160;
export const TASK_DESCRIPTION_MAX_LENGTH = 1000;

const TASK_STATUS_VALUES = ["todo", "in_progress", "done", "archived"] as const satisfies readonly TaskStatus[];
const TASK_PRIORITY_VALUES = ["low", "medium", "high", "urgent"] as const satisfies readonly TaskPriority[];

const TASK_STATUSES = new Set<string>(TASK_STATUS_VALUES);
const TASK_PRIORITIES = new Set<string>(TASK_PRIORITY_VALUES);

type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

export function jsonError(error: string, status = 400): Response {
  return Response.json({ error }, { status });
}

export async function readJsonObject(request: Request): Promise<ParseResult<Record<string, unknown>>> {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return { ok: false, error: "Request body must be valid JSON." };
  }

  if (!isPlainObject(body)) {
    return { ok: false, error: "Request body must be a JSON object." };
  }

  return { ok: true, value: body };
}

export function parseTaskTitle(value: unknown, required: boolean): ParseResult<string | undefined> {
  if (value === undefined) {
    return required
      ? { ok: false, error: "Task title is required." }
      : { ok: true, value: undefined };
  }

  if (typeof value !== "string") {
    return { ok: false, error: "Task title must be text." };
  }

  const title = value.trim();
  if (!title) {
    return { ok: false, error: "Task title is required." };
  }

  if (title.length > TASK_TITLE_MAX_LENGTH) {
    return { ok: false, error: `Task title must be ${TASK_TITLE_MAX_LENGTH} characters or fewer.` };
  }

  return { ok: true, value: title };
}

export function parseTaskDescription(value: unknown): ParseResult<string | null | undefined> {
  if (value === undefined) {
    return { ok: true, value: undefined };
  }

  if (value === null) {
    return { ok: true, value: null };
  }

  if (typeof value !== "string") {
    return { ok: false, error: "Description must be text." };
  }

  const description = value.trim();
  if (description.length > TASK_DESCRIPTION_MAX_LENGTH) {
    return { ok: false, error: `Description must be ${TASK_DESCRIPTION_MAX_LENGTH} characters or fewer.` };
  }

  return { ok: true, value: description || null };
}

export function parseRequiredId(value: unknown, label: string): ParseResult<string> {
  if (typeof value !== "string") {
    return { ok: false, error: `${label} is required.` };
  }

  const id = value.trim();
  if (!id) {
    return { ok: false, error: `${label} is required.` };
  }

  return { ok: true, value: id };
}

export function parseOptionalId(
  value: unknown,
  label: string,
  options: { allowNull?: boolean } = {}
): ParseResult<string | null | undefined> {
  if (value === undefined) {
    return { ok: true, value: undefined };
  }

  if (value === null) {
    return options.allowNull
      ? { ok: true, value: null }
      : { ok: false, error: `${label} must be text.` };
  }

  if (typeof value !== "string") {
    return { ok: false, error: `${label} must be text.` };
  }

  const id = value.trim();
  return { ok: true, value: id || undefined };
}

export function parseOptionalTaskStatus(value: unknown): ParseResult<TaskStatus | undefined> {
  if (value === undefined) {
    return { ok: true, value: undefined };
  }

  if (typeof value !== "string" || !TASK_STATUSES.has(value)) {
    return { ok: false, error: "Invalid task status." };
  }

  return { ok: true, value: value as TaskStatus };
}

export function parseOptionalTaskPriority(value: unknown): ParseResult<TaskPriority | undefined> {
  if (value === undefined) {
    return { ok: true, value: undefined };
  }

  if (typeof value !== "string" || !TASK_PRIORITIES.has(value)) {
    return { ok: false, error: "Invalid task priority." };
  }

  return { ok: true, value: value as TaskPriority };
}

export function parseCreateDueDate(value: unknown): ParseResult<Date | undefined> {
  if (value === undefined || value === null) {
    return { ok: true, value: undefined };
  }

  if (typeof value !== "string") {
    return { ok: false, error: "Due date must be text." };
  }

  const raw = value.trim();
  if (!raw) {
    return { ok: true, value: undefined };
  }

  const date = parseDateOnly(raw);
  if (!date) {
    return { ok: false, error: "Due date must use YYYY-MM-DD." };
  }

  return { ok: true, value: date };
}

export function parsePatchDueDate(value: unknown): ParseResult<Date | null | undefined> {
  if (value === undefined) {
    return { ok: true, value: undefined };
  }

  if (value === null) {
    return { ok: true, value: null };
  }

  if (typeof value !== "string") {
    return { ok: false, error: "Due date must be text." };
  }

  const raw = value.trim();
  if (!raw) {
    return { ok: true, value: null };
  }

  const date = parseDateOnly(raw);
  if (!date) {
    return { ok: false, error: "Due date must use YYYY-MM-DD." };
  }

  return { ok: true, value: date };
}

export function parseOptionalPosition(value: unknown): ParseResult<number | undefined> {
  if (value === undefined) {
    return { ok: true, value: undefined };
  }

  if (typeof value !== "number" || !Number.isFinite(value)) {
    return { ok: false, error: "Position must be a finite number." };
  }

  return { ok: true, value };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseDateOnly(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;

  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}
