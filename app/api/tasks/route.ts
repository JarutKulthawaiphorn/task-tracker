import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessProject, canAccessTask } from "@/lib/queries";
import { parseJsonBody } from "@/lib/api/parse-body";
import type { TaskStatus, TaskPriority } from "@/lib/generated/prisma/client";

// GET /api/tasks — list tasks with optional query filters
// Query params: projectId, status, priority, assigneeId
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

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
      project: { ownerId: session.user.id },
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

  return Response.json(tasks);
}

// POST /api/tasks — create a new task
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { title, description, status, priority, dueDate, projectId, parentTaskId, position } =
    parsed.body as {
      title: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string;
      projectId: string;
      parentTaskId?: string;
      position?: number;
    };

  if (!title || !projectId) {
    return Response.json({ error: "title and projectId are required" }, { status: 400 });
  }

  const canCreateInProject = await canAccessProject(projectId, session.user.id);
  if (!canCreateInProject) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  if (parentTaskId) {
    const canUseParent = await canAccessTask(parentTaskId, session.user.id);
    if (!canUseParent) {
      return Response.json({ error: "Parent task not found" }, { status: 404 });
    }
  }

  const task = await prisma.task.create({
    data: {
      title,
      description,
      status: status ?? "todo",
      priority: priority ?? "medium",
      dueDate: dueDate ? new Date(dueDate) : undefined,
      projectId,
      creatorId: session.user.id,
      parentTaskId,
      position: position ?? 0,
    },
    include: {
      project: { select: { id: true, name: true, color: true } },
      creator: { select: { id: true, name: true, avatarUrl: true } },
    },
  });

  return Response.json(task, { status: 201 });
}
