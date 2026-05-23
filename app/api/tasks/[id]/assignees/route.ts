import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { canAccessTask } from "@/lib/queries";
import { parseJsonBody } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, created, badRequest, notFound } from "@/lib/api/responses";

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

  const task = await prisma.task.findFirst({
    where: { id, project: { ownerId: authed.userId } },
  });
  if (!task) {
    return notFound("Task not found");
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { userId } = parsed.body as { userId: string };

  if (!userId) {
    return badRequest("userId is required");
  }

  const assignee = await prisma.taskAssignee.create({
    data: { taskId: id, userId },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
  });

  return created(assignee);
}
