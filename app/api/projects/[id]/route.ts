import { NextRequest } from "next/server";
import { z } from "zod";
import prisma from "@/lib/prisma";
import { canAccessProject } from "@/lib/queries";
import { parseBodyWithSchema } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, noContent, notFound } from "@/lib/api/responses";

// PATCH allows partial updates. The name check uses `.trim().length >= 1` to
// reject blank/whitespace-only names — PATCH should not blank a required field.
const updateProjectSchema = z.object({
  name: z
    .string()
    .max(80, "name must be 80 characters or fewer")
    .refine((s) => s.trim().length > 0, { message: "name cannot be empty" })
    .optional(),
  description: z
    .string()
    .max(1000, "description must be 1000 characters or fewer")
    .optional(),
  color: z.string().optional(),
});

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

  const parsed = await parseBodyWithSchema(request, updateProjectSchema);
  if (!parsed.ok) return parsed.response;
  const { name, description, color } = parsed.data;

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
