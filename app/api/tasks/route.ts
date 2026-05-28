import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { canAccessProject, canAccessTask } from "@/lib/queries";
import { parseBodyWithSchema } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, created, notFound } from "@/lib/api/responses";
import type { TaskStatus, TaskPriority } from "@/lib/generated/prisma/client";

const createTaskSchema = z.object({
  title: z.string().min(1, "title is required"),
  description: z.string().optional(),
  status: z.enum(["todo", "in_progress", "done", "archived"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  dueDate: z.string().optional(),
  projectId: z.string().min(1, "projectId is required"),
  parentTaskId: z.string().optional(),
  position: z.number().optional(),
});

// GET /api/tasks — list tasks with optional query filters
// Query params: projectId, status, priority, assigneeId
export async function GET(request: NextRequest) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { searchParams } = request.nextUrl;
  const projectId = searchParams.get("projectId") ?? undefined;
  const assigneeId = searchParams.get("assigneeId") ?? undefined;

  // Validate enum query params at the boundary. An invalid value is silently
  // dropped (treated as "no filter") rather than crashing Prisma at the WHERE.
  const VALID_STATUSES = new Set<TaskStatus>(["todo", "in_progress", "done", "archived"]);
  const VALID_PRIORITIES = new Set<TaskPriority>(["low", "medium", "high", "urgent"]);

  const rawStatus = searchParams.get("status");
  const status =
    rawStatus && VALID_STATUSES.has(rawStatus as TaskStatus)
      ? (rawStatus as TaskStatus)
      : undefined;

  const rawPriority = searchParams.get("priority");
  const priority =
    rawPriority && VALID_PRIORITIES.has(rawPriority as TaskPriority)
      ? (rawPriority as TaskPriority)
      : undefined;

  const tasks = await prisma.task.findMany({
    where: {
      project: { ownerId: authed.userId },
      ...(projectId && { projectId }),
      ...(status && { status }),
      ...(priority && { priority }),
      ...(assigneeId && { assignees: { some: { userId: assigneeId } } }),
    },
    include: {
      project: { select: { id: true, name: true, color: true } },
      creator: { select: { id: true, name: true, avatarUrl: true } },
      assignees: {
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
      },
      labels: { include: { label: true } },
      _count: { select: { subtasks: true, comments: true } },
    },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
  });

  return ok(tasks);
}

// POST /api/tasks — create a new task
export async function POST(request: NextRequest) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const parsed = await parseBodyWithSchema(request, createTaskSchema);
  if (!parsed.ok) return parsed.response;
  const { title, description, status, priority, dueDate, projectId, parentTaskId, position } =
    parsed.data;

  const canCreateInProject = await canAccessProject(projectId, authed.userId);
  if (!canCreateInProject) {
    return notFound("Project not found");
  }

  if (parentTaskId) {
    const canUseParent = await canAccessTask(parentTaskId, authed.userId);
    if (!canUseParent) {
      return notFound("Parent task not found");
    }
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      status: (status ?? "todo") as TaskStatus,
      priority: (priority ?? "medium") as TaskPriority,
      dueDate: dueDate ? new Date(dueDate) : undefined,
      projectId,
      creatorId: authed.userId,
      parentTaskId,
      position: position ?? 0,
    },
    include: {
      project: { select: { id: true, name: true, color: true } },
      creator: { select: { id: true, name: true, avatarUrl: true } },
    },
  });

  return created(task);
}
