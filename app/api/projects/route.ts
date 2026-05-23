import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { parseJsonBody } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, created, badRequest } from "@/lib/api/responses";

// GET /api/projects — list all projects owned by the current user
export async function GET() {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const projects = await prisma.project.findMany({
    where: { ownerId: authed.userId },
    include: {
      labels: true,
      tasks: {
        select: { id: true, status: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return ok(projects);
}

// POST /api/projects — create a new project
export async function POST(request: NextRequest) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { name, description, color } = parsed.body as {
    name: string;
    description?: string;
    color?: string;
  };

  if (!name) {
    return badRequest("name is required");
  }

  const project = await prisma.project.create({
    data: {
      name,
      description,
      color,
      ownerId: authed.userId,
    },
  });

  return created(project);
}
