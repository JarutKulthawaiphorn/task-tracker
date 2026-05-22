import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessTask } from "@/lib/queries";
import { parseJsonBody } from "@/lib/api/parse-body";

// GET /api/tasks/[id]/labels — list labels on a task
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

  const taskLabels = await prisma.taskLabel.findMany({
    where: { taskId: id },
    include: { label: true },
  });

  return Response.json(taskLabels.map((tl) => tl.label));
}

// POST /api/tasks/[id]/labels — attach a label to a task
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
  const { labelId } = parsed.body as { labelId: string };

  if (!labelId) {
    return Response.json({ error: "labelId is required" }, { status: 400 });
  }

  const label = await prisma.label.findFirst({
    where: { id: labelId, projectId: task.projectId },
    select: { id: true },
  });
  if (!label) {
    return Response.json({ error: "Label not found" }, { status: 404 });
  }

  const taskLabel = await prisma.taskLabel.create({
    data: { taskId: id, labelId },
    include: { label: true },
  });

  return Response.json(taskLabel.label, { status: 201 });
}

// DELETE /api/tasks/[id]/labels — detach a label from a task
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { labelId } = parsed.body as { labelId: string };

  if (!labelId) {
    return Response.json({ error: "labelId is required" }, { status: 400 });
  }

  const taskLabel = await prisma.taskLabel.findFirst({
    where: {
      taskId: id,
      labelId,
      task: { project: { ownerId: session.user.id } },
    },
  });
  if (!taskLabel) {
    return Response.json({ error: "Label not attached to this task" }, { status: 404 });
  }

  await prisma.taskLabel.delete({
    where: { taskId_labelId: { taskId: id, labelId } },
  });

  return new Response(null, { status: 204 });
}
