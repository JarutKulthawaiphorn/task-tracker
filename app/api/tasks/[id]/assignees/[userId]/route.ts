import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// DELETE /api/tasks/[id]/assignees/[userId] — remove an assignee from a task
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; userId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id, userId } = await params;

  const assignee = await prisma.taskAssignee.findFirst({
    where: {
      taskId: id,
      userId,
      task: { project: { ownerId: session.user.id } },
    },
  });
  if (!assignee) {
    return Response.json({ error: "Assignee not found" }, { status: 404 });
  }

  await prisma.taskAssignee.delete({
    where: { taskId_userId: { taskId: id, userId } },
  });

  return new Response(null, { status: 204 });
}
