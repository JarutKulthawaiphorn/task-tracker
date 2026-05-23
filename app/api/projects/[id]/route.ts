import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { canAccessProject } from "@/lib/queries";
import { parseJsonBody } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, noContent, badRequest, notFound } from "@/lib/api/responses";

// GET /api/projects/[id] — get a single project with its tasks and labels
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const project = await prisma.project.findFirst({
    where: { id, ownerId: authed.userId },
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
    return notFound("Project not found");
  }

  return ok(project);
}

// PATCH /api/projects/[id] — update a project (owner only)
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const canEditProject = await canAccessProject(id, authed.userId);
  if (!canEditProject) {
    return notFound("Project not found");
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
    return badRequest("name cannot be empty");
  }
  if (name !== undefined && name.length > 80) {
    return badRequest("name must be 80 characters or fewer");
  }
  if (description !== undefined && description.length > 1000) {
    return badRequest("description must be 1000 characters or fewer");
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

  return ok(updated);
}

// DELETE /api/projects/[id] — delete a project (owner only)
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const canDeleteProject = await canAccessProject(id, authed.userId);
  if (!canDeleteProject) {
    return notFound("Project not found");
  }

  await prisma.project.delete({ where: { id } });

  return noContent();
}
