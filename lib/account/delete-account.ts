import 'server-only';

import prisma from '@/lib/prisma';

export async function deleteUserAccount(userId: string): Promise<void> {
  await prisma.$transaction(async (tx) => {
    const ownedProjects = await tx.project.findMany({
      where: { ownerId: userId },
      select: { id: true },
    });
    const projectIds = ownedProjects.map((project) => project.id);

    const seedTasks = await tx.task.findMany({
      where: {
        OR: [
          { creatorId: userId },
          ...(projectIds.length > 0 ? [{ projectId: { in: projectIds } }] : []),
        ],
      },
      select: { id: true },
    });

    const taskIds = new Set(seedTasks.map((task) => task.id));
    let parentIds = [...taskIds];

    while (parentIds.length > 0) {
      const childTasks = await tx.task.findMany({
        where: { parentTaskId: { in: parentIds } },
        select: { id: true },
      });
      const newChildIds = childTasks.map((task) => task.id).filter((id) => !taskIds.has(id));
      if (newChildIds.length === 0) break;

      newChildIds.forEach((id) => taskIds.add(id));
      parentIds = newChildIds;
    }

    const idsToDelete = [...taskIds];
    if (idsToDelete.length > 0) {
      await tx.taskDueSoonEmail.deleteMany({ where: { taskId: { in: idsToDelete } } });
      await tx.activityLog.deleteMany({ where: { taskId: { in: idsToDelete } } });
      await tx.comment.deleteMany({ where: { taskId: { in: idsToDelete } } });
      await tx.taskLabel.deleteMany({ where: { taskId: { in: idsToDelete } } });
      await tx.taskAssignee.deleteMany({ where: { taskId: { in: idsToDelete } } });
      await tx.task.updateMany({
        where: { id: { in: idsToDelete } },
        data: { parentTaskId: null },
      });
      await tx.task.deleteMany({ where: { id: { in: idsToDelete } } });
    }

    await tx.taskDueSoonEmail.deleteMany({ where: { userId } });
    await tx.comment.deleteMany({ where: { authorId: userId } });
    await tx.activityLog.deleteMany({ where: { actorId: userId } });
    await tx.taskAssignee.deleteMany({ where: { userId } });
    await tx.emailVerificationToken.deleteMany({ where: { userId } });
    await tx.passwordResetToken.deleteMany({ where: { userId } });

    if (projectIds.length > 0) {
      await tx.label.deleteMany({ where: { projectId: { in: projectIds } } });
      await tx.project.deleteMany({ where: { id: { in: projectIds } } });
    }

    await tx.user.delete({ where: { id: userId } });
  });
}
