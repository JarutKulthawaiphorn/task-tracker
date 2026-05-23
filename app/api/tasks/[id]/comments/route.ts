import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { canAccessTask } from "@/lib/queries";
import { parseJsonBody } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, created, badRequest, notFound } from "@/lib/api/responses";

// GET /api/tasks/[id]/comments — list all comments on a task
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

  const comments = await prisma.comment.findMany({
    where: { taskId: id },
    include: { author: { select: { id: true, name: true, avatarUrl: true } } },
    orderBy: { createdAt: "asc" },
  });

  return ok(comments);
}

// POST /api/tasks/[id]/comments — add a comment to a task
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
  const { body: commentBody } = parsed.body as { body: string };

  if (!commentBody?.trim()) {
    return badRequest("body is required");
  }

  const comment = await prisma.comment.create({
    data: { taskId: id, authorId: authed.userId, body: commentBody },
    include: { author: { select: { id: true, name: true, avatarUrl: true } } },
  });

  return created(comment);
}
