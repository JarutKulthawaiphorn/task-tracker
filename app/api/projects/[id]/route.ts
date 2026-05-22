import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { parseJsonBody } from "@/lib/api/parse-body";

// GET /api/projects/[id] — get a single project with its tasks and labels
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const project = await prisma.project.findFirst({
    where: { id, ownerId: session.user.id },
    include: {
      owner: { select: { id: true, name: true, email: true, avatarUrl: true } },
      labels: true,
      tasks: {
        include: {
          assignees: {
            include: { user: { select: { id: true, name: true, avatarUrl: true } } },
          },
          labels: { include: { label: true } },
        },
        orderBy: { position: "asc" },
      },
    },
  });

  if (!project) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  return Response.json(project);
}

// PATCH /api/projects/[id] — update a project (owner only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const project = await prisma.project.findFirst({
    where: { id, ownerId: session.user.id },
  });
  if (!project) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { name, description, color } = parsed.body as {
    name?: string;
    description?: string;
    color?: string;
  };

  // Reject empty-string name (PATCH should not blank a required field).
  if (name !== undefined && !name.trim()) {
    return Response.json({ error: "name cannot be empty" }, { status: 400 });
  }
  if (name !== undefined && name.length > 80) {
    return Response.json({ error: "name must be 80 characters or fewer" }, { status: 400 });
  }
  if (description !== undefined && description.length > 1000) {
    return Response.json({ error: "description must be 1000 characters or fewer" }, { status: 400 });
  }

  // Only include fields that were actually sent — avoids writing `undefined`
  // and prevents callers from blanking fields by omission.
  const updated = await prisma.project.update({
    where: { id },
    data: {
      ...(name !== undefined && { name }),
      ...(description !== undefined && { description }),
      ...(color !== undefined && { color }),
    },
  });

  return Response.json(updated);
}

// DELETE /api/projects/[id] — delete a project (owner only)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const project = await prisma.project.findFirst({
    where: { id, ownerId: session.user.id },
  });
  if (!project) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  await prisma.project.delete({ where: { id } });

  return new Response(null, { status: 204 });
}
