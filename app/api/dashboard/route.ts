import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";

// GET /api/dashboard — return stats and recent activity for the current user
export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const userId = session.user.id;

  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const endOfToday = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000);
  const startOfWeek = new Date(startOfToday.getTime() - 7 * 24 * 60 * 60 * 1000);

  // Run all stat queries in parallel for performance
  const [openCount, overdueCount, doneThisWeek, dueTodayCount, recentActivity] =
    await Promise.all([
      // Open tasks assigned to this user
      prisma.task.count({
        where: {
          status: { in: ["todo", "in_progress"] },
          assignees: { some: { userId } },
        },
      }),

      // Overdue tasks assigned to this user
      prisma.task.count({
        where: {
          status: { in: ["todo", "in_progress"] },
          dueDate: { lt: now },
          assignees: { some: { userId } },
        },
      }),

      // Tasks completed this week by this user's projects
      prisma.task.count({
        where: {
          status: "done",
          updatedAt: { gte: startOfWeek },
          assignees: { some: { userId } },
        },
      }),

      // Tasks due today assigned to this user
      prisma.task.count({
        where: {
          dueDate: { gte: startOfToday, lt: endOfToday },
          status: { in: ["todo", "in_progress"] },
          assignees: { some: { userId } },
        },
      }),

      // Last 10 activity log entries across all tasks in user's projects
      prisma.activityLog.findMany({
        where: {
          task: { project: { ownerId: userId } },
        },
        include: {
          actor: { select: { id: true, name: true, avatarUrl: true } },
          task: { select: { id: true, title: true } },
        },
        orderBy: { createdAt: "desc" },
        take: 10,
      }),
    ]);

  return Response.json({
    stats: {
      openTasks: openCount,
      overdue: overdueCount,
      completedThisWeek: doneThisWeek,
      dueToday: dueTodayCount,
    },
    recentActivity,
  });
}
