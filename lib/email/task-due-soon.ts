import 'server-only';

import prisma from '@/lib/prisma';
import { isEmailVerificationRequired } from '@/lib/auth-policy';
import { sendEmail } from './send-email';
import { buildTaskDueSoonEmail, type TaskDueSoonEmailTask } from './templates/task-due-soon';

const OPEN_STATUSES = ['todo', 'in_progress'] as const;

export interface TaskDueSoonNotificationResult {
  checkedAssignments: number;
  emailsSent: number;
  tasksNotified: number;
  failures: { email: string; error: string }[];
}

interface PendingTask {
  taskId: string;
  title: string;
  projectName: string;
  priority: string;
  dueDate: Date;
}

interface PendingUser {
  userId: string;
  name: string;
  email: string;
  tasks: PendingTask[];
}

export async function sendTaskDueSoonNotifications(now = new Date()): Promise<TaskDueSoonNotificationResult> {
  const todayStart = startOfLocalDay(now);
  const tomorrowStart = new Date(todayStart);
  tomorrowStart.setDate(tomorrowStart.getDate() + 1);
  const userEmailFilter = isEmailVerificationRequired()
    ? { emailTaskDueSoon: true, emailVerified: { not: null } }
    : { emailTaskDueSoon: true };

  const assignments = await prisma.taskAssignee.findMany({
    where: {
      user: userEmailFilter,
      task: {
        status: { in: [...OPEN_STATUSES] },
        dueDate: { gte: todayStart, lt: tomorrowStart },
      },
    },
    select: {
      taskId: true,
      userId: true,
      user: { select: { name: true, email: true } },
      task: {
        select: {
          title: true,
          priority: true,
          dueDate: true,
          project: { select: { name: true } },
        },
      },
    },
  });

  if (assignments.length === 0) {
    return { checkedAssignments: 0, emailsSent: 0, tasksNotified: 0, failures: [] };
  }

  const existingNotifications = await prisma.taskDueSoonEmail.findMany({
    where: {
      taskId: { in: [...new Set(assignments.map((assignment) => assignment.taskId))] },
      userId: { in: [...new Set(assignments.map((assignment) => assignment.userId))] },
    },
    select: { taskId: true, userId: true },
  });
  const existingKeys = new Set(
    existingNotifications.map((notification) => makeNotificationKey(notification.taskId, notification.userId))
  );

  const pendingByUser = new Map<string, PendingUser>();
  for (const assignment of assignments) {
    if (existingKeys.has(makeNotificationKey(assignment.taskId, assignment.userId))) continue;
    if (!assignment.task.dueDate) continue;

    const current = pendingByUser.get(assignment.userId) ?? {
      userId: assignment.userId,
      name: assignment.user.name,
      email: assignment.user.email,
      tasks: [],
    };

    current.tasks.push({
      taskId: assignment.taskId,
      title: assignment.task.title,
      projectName: assignment.task.project.name,
      priority: assignment.task.priority,
      dueDate: assignment.task.dueDate,
    });
    pendingByUser.set(assignment.userId, current);
  }

  const result: TaskDueSoonNotificationResult = {
    checkedAssignments: assignments.length,
    emailsSent: 0,
    tasksNotified: 0,
    failures: [],
  };

  const appUrl = getAppUrl();
  for (const pendingUser of pendingByUser.values()) {
    const emailTasks: TaskDueSoonEmailTask[] = pendingUser.tasks.map((task) => ({
      title: task.title,
      projectName: task.projectName,
      priority: task.priority,
      dueDate: task.dueDate,
    }));

    const email = buildTaskDueSoonEmail({
      name: pendingUser.name,
      appUrl,
      tasks: emailTasks,
    });
    const sendResult = await sendEmail({ to: pendingUser.email, ...email });

    if (!sendResult.ok) {
      result.failures.push({ email: pendingUser.email, error: sendResult.error });
      continue;
    }

    await prisma.$transaction(
      pendingUser.tasks.map((task) =>
        prisma.taskDueSoonEmail.upsert({
          where: {
            taskId_userId: {
              taskId: task.taskId,
              userId: pendingUser.userId,
            },
          },
          update: {},
          create: {
            taskId: task.taskId,
            userId: pendingUser.userId,
          },
        })
      )
    );

    result.emailsSent += 1;
    result.tasksNotified += pendingUser.tasks.length;
  }

  return result;
}

function makeNotificationKey(taskId: string, userId: string): string {
  return `${taskId}:${userId}`;
}

function startOfLocalDay(value: Date): Date {
  return new Date(value.getFullYear(), value.getMonth(), value.getDate());
}

function getAppUrl(): string {
  return (process.env.APP_URL ?? process.env.AUTH_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
}
