import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { canAccessTask } from "@/lib/queries";
import { parseBodyWithSchema } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, created, noContent, notFound } from "@/lib/api/responses";

// Both POST (attach) and DELETE (detach) require a labelId in the body.
const taskLabelSchema = z.object({
  labelId: z.string().min(1, "labelId is required"),
});

// GET /api/tasks/[id]/labels — list labels on a task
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

  const taskLabels = await prisma.taskLabel.findMany({
    where: { taskId: id },
    include: { label: true },
  });

  return ok(taskLabels.map((tl) => tl.label));
}

// POST /api/tasks/[id]/labels — attach a label to a task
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

  const parsed = await parseBodyWithSchema(request, taskLabelSchema);
  if (!parsed.ok) return parsed.response;
  const { labelId } = parsed.data;

  const label = await prisma.label.findFirst({
    where: { id: labelId, projectId: task.projectId },
    select: { id: true },
  });
  if (!label) {
    return notFound("Label not found");
  }

  const taskLabel = await prisma.taskLabel.create({
    data: { taskId: id, labelId },
    include: { label: true },
  });

  return created(taskLabel.label);
}

// DELETE /api/tasks/[id]/labels — detach a label from a task
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const parsed = await parseBodyWithSchema(request, taskLabelSchema);
  if (!parsed.ok) return parsed.response;
  const { labelId } = parsed.data;

  const taskLabel = await prisma.taskLabel.findFirst({
    where: {
      taskId: id,
      labelId,
      task: { project: { ownerId: authed.userId } },
    },
  });
  if (!taskLabel) {
    return notFound("Label not attached to this task");
  }

  await prisma.taskLabel.delete({
    where: { taskId_labelId: { taskId: id, labelId } },
  });

  return noContent();
}
