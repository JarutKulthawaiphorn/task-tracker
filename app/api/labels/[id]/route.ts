import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { parseBodyWithSchema } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, noContent, notFound } from "@/lib/api/responses";

const updateLabelSchema = z.object({
  name: z.string().optional(),
  color: z.string().optional(),
});

// PATCH /api/labels/[id] — update a label's name or color
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const label = await prisma.label.findFirst({
    where: { id, project: { ownerId: authed.userId } },
  });
  if (!label) {
    return notFound("Label not found");
  }

  const parsed = await parseBodyWithSchema(request, updateLabelSchema);
  if (!parsed.ok) return parsed.response;
  const { name, color } = parsed.data;

  const updated = await prisma.label.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(color !== undefined && { color }),
    },
  });

  return ok(updated);
}

// DELETE /api/labels/[id] — delete a label
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const label = await prisma.label.findFirst({
    where: { id, project: { ownerId: authed.userId } },
  });
  if (!label) {
    return notFound("Label not found");
  }

  await prisma.label.delete({ where: { id } });

  return noContent();
}
