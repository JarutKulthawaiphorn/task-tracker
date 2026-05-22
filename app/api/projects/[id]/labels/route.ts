import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessProject } from "@/lib/queries";
import { parseJsonBody } from "@/lib/api/parse-body";

// GET /api/projects/[id]/labels — list labels for a project
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const canReadProject = await canAccessProject(id, session.user.id);
  if (!canReadProject) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  const labels = await prisma.label.findMany({
    where: { projectId: id },
    orderBy: { name: "asc" },
  });

  return Response.json(labels);
}

// POST /api/projects/[id]/labels — create a new label for a project
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  const canCreateLabel = await canAccessProject(id, session.user.id);
  if (!canCreateLabel) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { name, color } = parsed.body as { name: string; color: string };

  if (!name || !color) {
    return Response.json({ error: "name and color are required" }, { status: 400 });
  }

  const label = await prisma.label.create({
    data: { name, color, projectId: id },
  });

  return Response.json(label, { status: 201 });
}
