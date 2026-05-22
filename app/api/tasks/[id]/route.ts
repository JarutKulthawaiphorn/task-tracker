import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessTask } from "@/lib/queries";
import { parseJsonBody } from "@/lib/api/parse-body";
import type { TaskStatus, TaskPriority } from "@/lib/generated/prisma/client";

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

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { title, description, status, priority, dueDate, position, parentTaskId } =
    parsed.body as {
      title?: string;
      description?: string;
      status?: TaskStatus;
      priority?: TaskPriority;
      dueDate?: string | null;
      position?: number;
      parentTaskId?: string | null;
    };

  if (parentTaskId) {
    const canUseParent = await canAccessTask(parentTaskId, session.user.id);
    if (!canUseParent) {
      return Response.json({ error: "Parent task not found" }, { status: 404 });
    }
  }

  const updated = await prisma.task.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(status !== undefined && { status }),
      ...(priority !== undefined && { priority }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      ...(position !== undefined && { position }),
      ...(parentTaskId !== undefined && { parentTaskId }),
    },
  });

  return Response.json(updated);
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

  await prisma.task.delete({ where: { id } });

  return new Response(null, { status: 204 });
}
