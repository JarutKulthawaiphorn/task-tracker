import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessTask } from "@/lib/queries";
import { parseJsonBody } from "@/lib/api/parse-body";

// GET /api/tasks/[id]/assignees — list all assignees on a task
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

  const assignees = await prisma.taskAssignee.findMany({
    where: { taskId: id },
    include: { user: { select: { id: true, name: true, email: true, avatarUrl: true } } },
  });

  return Response.json(assignees);
}

// POST /api/tasks/[id]/assignees — add a user as an assignee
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
  const { userId } = parsed.body as { userId: string };

  if (!userId) {
    return Response.json({ error: "userId is required" }, { status: 400 });
  }

  const assignee = await prisma.taskAssignee.create({
    data: { taskId: id, userId },
    include: { user: { select: { id: true, name: true, avatarUrl: true } } },
  });

  return Response.json(assignee, { status: 201 });
}
