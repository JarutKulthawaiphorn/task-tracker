import { NextRequest } from "next/server";
import prisma from "@/lib/prisma";
import { parseJsonBody } from "@/lib/api/parse-body";
import { requireApiAuth } from "@/lib/api/auth";
import { ok, notFound } from "@/lib/api/responses";

// GET /api/users/me — get the current user's profile
export async function GET() {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const user = await prisma.user.findUnique({
    where: { id: authed.userId },
    select: { id: true, name: true, email: true, avatarUrl: true, createdAt: true },
  });

  if (!user) {
    return notFound("User not found");
  }

  return ok(user);
}

// PATCH /api/users/me — update the current user's name or avatar
export async function PATCH(request: NextRequest) {
  const authed = await requireApiAuth();
  if (!authed.ok) return authed.response;

  const parsed = await parseJsonBody(request);
  if (!parsed.ok) return parsed.response;
  const { name, avatarUrl } = parsed.body as { name?: string; avatarUrl?: string };

  const updated = await prisma.user.update({
    where: { id: authed.userId },
    data: {
      ...(name !== undefined && { name }),
      ...(avatarUrl !== undefined && { avatarUrl }),
    },
    select: { id: true, name: true, email: true, avatarUrl: true, createdAt: true },
  });

  return ok(updated);
}
