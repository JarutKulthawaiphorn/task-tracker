import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { canAccessTask } from "@/lib/queries";
import { parseBodyWithSchema } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, created, notFound } from "@/lib/api/responses";

const addAssigneeSchema = z.object({
  userId: z.string().min(1, "userId is required"),
});

// GET /api/tasks/[id]/assignees — list all assignees on a task
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const canReadTask = await canAccessTask(id, authed.userId);
  if (!canReadTask) {
    return notFound("Task not found");
  }

  const assignees = await prisma.taskAssignee.findMany({
    where: { taskId: id },
    include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
  });

  return ok(assignees);
}

// POST /api/tasks/[id]/assignees — add a user as an assignee
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const canAssignTask = await canAccessTask(id, authed.userId);
  if (!canAssignTask) {
    return notFound("Task not found");
  }

  const parsed = await parseBodyWithSchema(request, addAssigneeSchema);
  if (!parsed.ok) return parsed.response;
  const { userId } = parsed.data;

  const assignee = await prisma.taskAssignee.create({
    data: { taskId: id, userId },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
  });

  return created(assignee);
}
