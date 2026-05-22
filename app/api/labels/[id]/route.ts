import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { parseJsonBody } from "@/lib/api/parse-body";

// PATCH /api/labels/[id] — update a label's name or color
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const label = await prisma.label.findFirst({
    where: { id, project: { ownerId: session.user.id } },
  });
  if (!label) {
    return Response.json({ error: "Label not found" }, { status: 404 });
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { name, color } = parsed.body as { name?: string; color?: string };

  const updated = await prisma.label.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(color !== undefined && { color }),
    },
  });

  return Response.json(updated);
}

// DELETE /api/labels/[id] — delete a label
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const label = await prisma.label.findFirst({
    where: { id, project: { ownerId: session.user.id } },
  });
  if (!label) {
    return Response.json({ error: "Label not found" }, { status: 404 });
  }

  await prisma.label.delete({ where: { id } });

  return new Response(null, { status: 204 });
}
