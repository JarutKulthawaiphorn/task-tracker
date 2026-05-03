import 'server-only';

import prisma from '@/lib/prisma';

const ACTIVITY_LOG_TTL_MS = 30 * 24 * 60 * 60 * 1000;

export async function pruneOldActivityLogs(now = new Date()): Promise<{ deleted: number }> {
  const cutoff = new Date(now.getTime() - ACTIVITY_LOG_TTL_MS);
  const result = await prisma.activityLog.deleteMany({
    where: { createdAt: { lt: cutoff } },
  });
  return { deleted: result.count };
}
