import { sendTaskDueSoonNotifications } from '@/lib/email/task-due-soon';
import { pruneOldActivityLogs } from '@/lib/maintenance';
import { ok, errorResponse } from '@/lib/api/responses';

export const runtime = 'nodejs';

export async function GET(request: Request) {
  return handleTaskDueSoonNotificationRequest(request);
}

export async function POST(request: Request) {
  return handleTaskDueSoonNotificationRequest(request);
}

async function handleTaskDueSoonNotificationRequest(request: Request): Promise<Response> {
  const secret = process.env.CRON_SECRET;
  if (!secret) {
    return errorResponse('CRON_SECRET is not set.', 500);
  }

  const authorization = request.headers.get('authorization');
  if (authorization !== `Bearer ${secret}`) {
    return errorResponse('Unauthorized.', 401);
  }

  const [notifications, prune] = await Promise.all([
    sendTaskDueSoonNotifications(),
    pruneOldActivityLogs(),
  ]);
  return ok({ notifications, prune });
}
