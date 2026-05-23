import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { canAccessProject } from "@/lib/queries";
import { parseJsonBody } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, created, badRequest, notFound } from "@/lib/api/responses";

// GET /api/projects/[id]/labels — list labels for a project
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const canReadProject = await canAccessProject(id, authed.userId);
  if (!canReadProject) {
    return notFound("Project not found");
  }

  const labels = await prisma.label.findMany({
    where: { projectId: id },
    orderBy: { name: "asc" },
  });

  return ok(labels);
}

// POST /api/projects/[id]/labels — create a new label for a project
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const { id } = await params;

  const canCreateLabel = await canAccessProject(id, authed.userId);
  if (!canCreateLabel) {
    return notFound("Project not found");
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { name, color } = parsed.body as { name: string; color: string };

  if (!name || !color) {
    return badRequest("name and color are required");
  }

  const label = await prisma.label.create({
    data: { name, color, projectId: id },
  });

  return created(label);
}
