import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { parseJsonBody } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, noContent, badRequest, forbidden, notFound } from "@/lib/api/responses";

// PATCH /api/tasks/[id]/comments/[commentId] — edit a comment (author only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; commentId: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id, commentId } = await params;

  const comment = await prisma.comment.findFirst({
    where: { id: commentId, taskId: id, task: { project: { ownerId: authed.userId } } },
  });
  if (!comment) {
    return notFound("Comment not found");
  }
  if (comment.authorId !== authed.userId) {
    return forbidden();
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { body: newBody } = parsed.body as { body: string };

  if (!newBody?.trim()) {
    return badRequest("body is required");
  }

  const updated = await prisma.comment.update({
    where: { id: commentId },
    data: { body: newBody, editedAt: new Date() },
    include: { author: { select: { id: true, name: true, avatarUrl: true } } },
  });

  return ok(updated);
}

// DELETE /api/tasks/[id]/comments/[commentId] — delete a comment (author only)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string; commentId: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id, commentId } = await params;

  const comment = await prisma.comment.findFirst({
    where: { id: commentId, taskId: id, task: { project: { ownerId: authed.userId } } },
  });
  if (!comment) {
    return notFound("Comment not found");
  }
  if (comment.authorId !== authed.userId) {
    return forbidden();
  }

  await prisma.comment.delete({ where: { id: commentId } });

  return noContent();
}
