import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET /api/users — list all users (useful for assignee pickers)
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    where: { id: session.user.id },
    select: { id: true, name: true, email: true, avatarUrl: true, createdAt: true },
    orderBy: { name: "asc" },
  });

  return Response.json(users);
}
