import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessTask } from "@/lib/queries";
import { parseJsonBody } from "@/lib/api/parse-body";

// GET /api/tasks/[id]/comments — list all comments on a task
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const canReadTask = await canAccessTask(id, session.user.id);
  if (!canReadTask) {
    return Response.json({ error: "Task not found" }, { status: 404 });
  }

  const comments = await prisma.comment.findMany({
    where: { taskId: id },
    include: { author: { select: { id: true, name: true, avatarUrl: true } } },
    orderBy: { createdAt: "asc" },
  });

  return Response.json(comments);
}

// POST /api/tasks/[id]/comments — add a comment to a task
export async function POST(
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
  const { body: commentBody } = parsed.body as { body: string };

  if (!commentBody?.trim()) {
    return Response.json({ error: "body is required" }, { status: 400 });
  }

  const comment = await prisma.comment.create({
    data: { taskId: id, authorId: session.user.id, body: commentBody },
    include: { author: { select: { id: true, name: true, avatarUrl: true } } },
  });

  return Response.json(comment, { status: 201 });
}
