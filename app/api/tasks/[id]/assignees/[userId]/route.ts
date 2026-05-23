import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { requireApiAuth } from "@/lib/api/auth";
import { noContent, notFound } from "@/lib/api/responses";

// DELETE /api/tasks/[id]/assignees/[userId] — remove an assignee from a task
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id, userId } = await params;

  const assignee = await prisma.taskAssignee.findFirst({
    where: {
      taskId: id,
      userId,
      task: { project: { ownerId: authed.userId } },
    },
  });
  if (!assignee) {
    return notFound("Assignee not found");
  }

  await prisma.taskAssignee.delete({
    where: { taskId_userId: { taskId: id, userId } },
  });

  return noContent();
}
