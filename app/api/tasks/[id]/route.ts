import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { canAccessTask } from "@/lib/queries";
import { parseBodyWithSchema } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, noContent, forbidden, notFound } from "@/lib/api/responses";
import type { TaskStatus, TaskPriority } from "@/lib/generated/prisma/client";

// PATCH allows partial updates. dueDate and parentTaskId are nullable so
// callers can clear them; everything else is omittable but not nullable.
const updateTaskSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  status: z.enum(["todo", "in_progress", "done", "archived"]).optional(),
  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),
  dueDate: z.string().nullable().optional(),
  position: z.number().optional(),
  parentTaskId: z.string().nullable().optional(),
});

// GET /api/tasks/[id] — get a single task with full details
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const task = await prisma.task.findFirst({
    where: { id, project: { ownerId: authed.userId } },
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
    return notFound("Task not found");
  }

  return ok(task);
}

// PATCH /api/tasks/[id] — update a task's fields
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const canEditTask = await canAccessTask(id, authed.userId);
  if (!canEditTask) {
    return notFound("Task not found");
  }

  const parsed = await parseBodyWithSchema(request, updateTaskSchema);
  if (!parsed.ok) return parsed.response;
  const { title, description, status, priority, dueDate, position, parentTaskId } =
    parsed.data;

  if (parentTaskId) {
    const canUseParent = await canAccessTask(parentTaskId, authed.userId);
    if (!canUseParent) {
      return notFound("Parent task not found");
    }
  }

  const updated = await prisma.task.update({
    where: { id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(status !== undefined && { status: status as TaskStatus }),
      ...(priority !== undefined && { priority: priority as TaskPriority }),
      ...(dueDate !== undefined && { dueDate: dueDate ? new Date(dueDate) : null }),
      ...(position !== undefined && { position }),
      ...(parentTaskId !== undefined && { parentTaskId }),
    },
  });

  return ok(updated);
}

// DELETE /api/tasks/[id] — delete a task (creator only)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const task = await prisma.task.findFirst({
    where: { id, project: { ownerId: authed.userId } },
  });
  if (!task) {
    return notFound("Task not found");
  }
  if (task.creatorId !== authed.userId) {
    return forbidden();
  }

  await prisma.task.delete({ where: { id } });

  return noContent();
}
