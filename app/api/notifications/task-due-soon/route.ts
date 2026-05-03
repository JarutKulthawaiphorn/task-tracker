import { sendTaskDueSoonNotifications } from '@/lib/email/task-due-soon';
import { pruneOldActivityLogs } from '@/lib/maintenance';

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
    return Response.json({ error: 'CRON_SECRET is not set.' }, { status: 500 });
  }

  const authorization = request.headers.get('authorization');
  if (authorization !== `Bearer ${secret}`) {
    return Response.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const [notifications, prune] = await Promise.all([
    sendTaskDueSoonNotifications(),
    pruneOldActivityLogs(),
  ]);
  return Response.json({ notifications, prune });
}
