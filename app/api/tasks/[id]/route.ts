import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessTask } from "@/lib/queries";
import type { TaskStatus, TaskPriority } from "@/lib/generated/prisma/client";
import { revalidateTaskViews } from "@/lib/task-revalidation";
import {
  jsonError,
  parseOptionalId,
  parseOptionalPosition,
  parseOptionalTaskPriority,
  parseOptionalTaskStatus,
  parsePatchDueDate,
  parseTaskDescription,
  parseTaskTitle,
  readJsonObject,
} from "@/lib/task-api-validation";

// GET /api/tasks/[id] — get a single task with full details
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const task = await prisma.task.findFirst({
    where: { id, project: { ownerId: session.user.id } },
    include: {
      project: { select: { id: true, name: true, color: true } },
      creator: { select: { id: true, name: true, avatarUrl: true } },
      assignees: {
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
      },
      labels: { include: { label: true } },
      subtasks: {
        include: {
          assignees: {
            include: { user: { select: { id: true, name: true, avatarUrl: true } } },
          },
        },
        orderBy: { position: "asc" },
      },
      comments: {
        include: { author: { select: { id: true, name: true, avatarUrl: true } } },
        orderBy: { createdAt: "asc" },
      },
      activityLogs: {
        include: { actor: { select: { id: true, name: true, avatarUrl: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!task) {
    return Response.json({ error: "Task not found" }, { status: 404 });
  }

  return Response.json(task);
}

// PATCH /api/tasks/[id] — update a task's fields
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const task = await prisma.task.findFirst({
    where: { id, project: { ownerId: session.user.id } },
  });
  if (!task) {
    return Response.json({ error: "Task not found" }, { status: 404 });
  }

  const bodyResult = await readJsonObject(request);
  if (!bodyResult.ok) return jsonError(bodyResult.error);

  const body = bodyResult.value;

  const titleResult = parseTaskTitle(body.title, false);
  if (!titleResult.ok) return jsonError(titleResult.error);

  const descriptionResult = parseTaskDescription(body.description);
  if (!descriptionResult.ok) return jsonError(descriptionResult.error);

  const statusResult = parseOptionalTaskStatus(body.status);
  if (!statusResult.ok) return jsonError(statusResult.error);

  const priorityResult = parseOptionalTaskPriority(body.priority);
  if (!priorityResult.ok) return jsonError(priorityResult.error);

  const dueDateResult = parsePatchDueDate(body.dueDate);
  if (!dueDateResult.ok) return jsonError(dueDateResult.error);

  const positionResult = parseOptionalPosition(body.position);
  if (!positionResult.ok) return jsonError(positionResult.error);

  const parentTaskIdResult = parseOptionalId(body.parentTaskId, "parentTaskId", { allowNull: true });
  if (!parentTaskIdResult.ok) return jsonError(parentTaskIdResult.error);

  const parentTaskId = parentTaskIdResult.value;

  if (parentTaskId) {
    if (parentTaskId === id) {
      return Response.json({ error: "A task cannot be its own parent." }, { status: 400 });
    }

    const canUseParent = await canAccessTask(parentTaskId, session.user.id);
    if (!canUseParent) {
      return Response.json({ error: "Parent task not found" }, { status: 404 });
    }
  }

  const data: {
    title?: string;
    description?: string | null;
    status?: TaskStatus;
    priority?: TaskPriority;
    dueDate?: Date | null;
    position?: number;
    parentTaskId?: string | null;
  } = {};

  if (titleResult.value !== undefined) data.title = titleResult.value;
  if (descriptionResult.value !== undefined) data.description = descriptionResult.value;
  if (statusResult.value !== undefined) data.status = statusResult.value;
  if (priorityResult.value !== undefined) data.priority = priorityResult.value;
  if (dueDateResult.value !== undefined) data.dueDate = dueDateResult.value;
  if (positionResult.value !== undefined) data.position = positionResult.value;
  if (parentTaskId !== undefined) data.parentTaskId = parentTaskId;

  if (Object.keys(data).length === 0) {
    return Response.json({ error: "Provide at least one task field to update." }, { status: 400 });
  }

  try {
    const updated = await prisma.task.update({
      where: { id },
      data,
    });

    revalidateTaskViews();
    return Response.json(updated);
  } catch (error) {
    console.error(`[api/tasks] update failed: ${error instanceof Error ? error.message : "unknown error"}`);
    return Response.json({ error: "Could not update the task." }, { status: 500 });
  }
}

// DELETE /api/tasks/[id] — delete a task (creator only)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const task = await prisma.task.findFirst({
    where: { id, project: { ownerId: session.user.id } },
  });
  if (!task) {
    return Response.json({ error: "Task not found" }, { status: 404 });
  }
  if (task.creatorId !== session.user.id) {
    return Response.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    await prisma.task.delete({ where: { id } });
  } catch (error) {
    console.error(`[api/tasks] delete failed: ${error instanceof Error ? error.message : "unknown error"}`);
    return Response.json({ error: "Could not delete the task." }, { status: 500 });
  }

  revalidateTaskViews();
  return new Response(null, { status: 204 });
}
