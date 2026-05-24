'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { canAccessProject, getTaskDetail } from '@/lib/queries';
import { logger } from '@/lib/logger';
import type { Comment, TaskDetail, TaskPriority, TaskStatus } from '@/types';

const TASK_STATUSES = new Set<TaskStatus>(['todo', 'in_progress', 'done', 'archived']);
const TASK_PRIORITIES = new Set<TaskPriority>(['low', 'medium', 'high', 'urgent']);

export interface TaskFormState {
  error: string;
  success: string;
}

export interface CommentFormState {
  error: string;
  comment: Comment | null;
}

export interface TaskDetailResult {
  taskDetail: TaskDetail | null;
  error: string;
}

export async function loadTaskDetailAction(taskId: string): Promise<TaskDetailResult> {
  const session = await auth();
  if (!session?.user?.id) {
    return { taskDetail: null, error: 'You must be logged in.' };
  }

  const trimmedId = taskId.trim();
  if (!trimmedId) {
    return { taskDetail: null, error: 'Task is missing.' };
  }

  const detail = await getTaskDetail(trimmedId, session.user.id);
  if (!detail) {
    return { taskDetail: null, error: 'Task not found.' };
  }
  return { taskDetail: detail, error: '' };
}

function revalidateTaskViews() {
  revalidatePath('/dashboard');
  revalidatePath('/my-tasks');
  revalidatePath('/project-board');
  revalidatePath('/projects');
  revalidatePath('/search');
}

function normalizeOptionalDate(value: FormDataEntryValue | null): Date | null {
  const raw = String(value ?? '').trim();
  if (!raw) return null;

  const date = new Date(`${raw}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function createTaskAction(
  _previousState: TaskFormState,
  formData: FormData
): Promise<TaskFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in to create a task.', success: '' };
  }
  const userId = session.user.id;

  const title = String(formData.get('title') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const projectId = String(formData.get('projectId') ?? '').trim();
  const requestedStatus = String(formData.get('status') ?? 'todo') as TaskStatus;
  const requestedPriority = String(formData.get('priority') ?? 'medium') as TaskPriority;
  const dueDate = normalizeOptionalDate(formData.get('dueDate'));

  if (!title) {
    return { error: 'Task title is required.', success: '' };
  }

  if (title.length > 160) {
    return { error: 'Task title must be 160 characters or fewer.', success: '' };
  }

  if (description.length > 1000) {
    return { error: 'Description must be 1000 characters or fewer.', success: '' };
  }

  if (!projectId) {
    return { error: 'Choose a project for this task.', success: '' };
  }

  const canCreateInProject = await canAccessProject(projectId, userId);
  if (!canCreateInProject) {
    return { error: 'Project not found.', success: '' };
  }

  const status = TASK_STATUSES.has(requestedStatus) ? requestedStatus : 'todo';
  const priority = TASK_PRIORITIES.has(requestedPriority) ? requestedPriority : 'medium';

  try {
    await prisma.task.create({
      data: {
        title,
        description: description || null,
        status,
        priority,
        dueDate,
        projectId,
        creatorId: userId,
        assignees: {
          create: { userId },
        },
        activityLogs: {
          create: {
            actorId: userId,
            action: 'created this task',
            metadata: {},
          },
        },
      },
      select: { id: true },
    });
  } catch (error) {
    logger.error(`[tasks] create failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not create the task. Please try again.', success: '' };
  }

  revalidateTaskViews();
  return { error: '', success: 'Task created.' };
}

export async function updateTaskStatusAction(taskId: string, status: TaskStatus): Promise<{ error: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.' };
  }
  const userId = session.user.id;

  if (!TASK_STATUSES.has(status)) {
    return { error: 'Invalid task status.' };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.task.updateMany({
        where: { id: taskId, project: { ownerId: userId } },
        data: { status },
      });

      if (updated.count === 0) return { found: false as const };

      await tx.activityLog.create({
        data: {
          taskId,
          actorId: userId,
          action: `changed status to ${status.replace('_', ' ')}`,
          metadata: { status },
        },
      });

      return { found: true as const };
    });

    if (!result.found) return { error: 'Task not found.' };
  } catch (error) {
    logger.error(`[tasks] status update failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not update the task status.' };
  }

  revalidateTaskViews();
  return { error: '' };
}

export async function updateTaskPriorityAction(taskId: string, priority: TaskPriority): Promise<{ error: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.' };
  }
  const userId = session.user.id;

  if (!TASK_PRIORITIES.has(priority)) {
    return { error: 'Invalid task priority.' };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.task.updateMany({
        where: { id: taskId, project: { ownerId: userId } },
        data: { priority },
      });

      if (updated.count === 0) return { found: false as const };

      await tx.activityLog.create({
        data: {
          taskId,
          actorId: userId,
          action: `changed priority to ${priority}`,
          metadata: { priority },
        },
      });

      return { found: true as const };
    });

    if (!result.found) return { error: 'Task not found.' };
  } catch (error) {
    logger.error(`[tasks] priority update failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not update the task priority.' };
  }

  revalidateTaskViews();
  return { error: '' };
}

export async function updateTaskDueDateAction(taskId: string, dueDateValue: string): Promise<{ error: string }> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.' };
  }
  const userId = session.user.id;

  const rawDueDate = dueDateValue.trim();
  const dueDate = normalizeOptionalDate(rawDueDate);
  if (rawDueDate && !dueDate) {
    return { error: 'Invalid due date.' };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const updated = await tx.task.updateMany({
        where: { id: taskId, project: { ownerId: userId } },
        data: { dueDate },
      });

      if (updated.count === 0) return { found: false as const };

      // Clear "due soon" send history so a re-email can fire if the date moves back.
      await tx.taskDueSoonEmail.deleteMany({ where: { taskId } });

      await tx.activityLog.create({
        data: {
          taskId,
          actorId: userId,
          action: rawDueDate ? `changed due date to ${rawDueDate}` : 'cleared the due date',
          metadata: { dueDate: rawDueDate || null },
        },
      });

      return { found: true as const };
    });

    if (!result.found) return { error: 'Task not found.' };
  } catch (error) {
    logger.error(`[tasks] due date update failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not update the due date.' };
  }

  revalidateTaskViews();
  return { error: '' };
}

export async function deleteTasksAction(
  _previousState: TaskFormState,
  formData: FormData
): Promise<TaskFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.', success: '' };
  }
  const userId = session.user.id;

  const taskIds = [...new Set(formData.getAll('taskIds').map((value) => String(value).trim()).filter(Boolean))];
  if (taskIds.length === 0) {
    return { error: 'Select at least one task to delete.', success: '' };
  }

  const ownedTasks = await prisma.task.findMany({
    where: { id: { in: taskIds }, project: { ownerId: userId } },
    select: { id: true },
  });

  if (ownedTasks.length !== taskIds.length) {
    return { error: 'One or more tasks could not be found.', success: '' };
  }

  const deleteLevels: string[][] = [taskIds];
  const allTaskIds = new Set(taskIds);
  let parentIds = taskIds;

  while (parentIds.length > 0) {
    const childTasks = await prisma.task.findMany({
      where: { parentTaskId: { in: parentIds }, project: { ownerId: userId } },
      select: { id: true },
    });

    const childIds = childTasks.map((task) => task.id).filter((id) => !allTaskIds.has(id));
    if (childIds.length === 0) break;

    deleteLevels.push(childIds);
    childIds.forEach((id) => allTaskIds.add(id));
    parentIds = childIds;
  }

  const idsToDelete = [...allTaskIds];

  try {
    await prisma.$transaction(async (tx) => {
      await tx.activityLog.deleteMany({ where: { taskId: { in: idsToDelete } } });
      await tx.comment.deleteMany({ where: { taskId: { in: idsToDelete } } });
      await tx.taskLabel.deleteMany({ where: { taskId: { in: idsToDelete } } });
      await tx.taskAssignee.deleteMany({ where: { taskId: { in: idsToDelete } } });

      for (const level of [...deleteLevels].reverse()) {
        await tx.task.deleteMany({ where: { id: { in: level } } });
      }
    });
  } catch (error) {
    logger.error(`[tasks] delete failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not delete the selected tasks.', success: '' };
  }

  revalidateTaskViews();
  return {
    error: '',
    success: taskIds.length === 1 ? 'Task deleted.' : `${taskIds.length} tasks deleted.`,
  };
}

export async function updateTaskDescriptionAction(
  _previousState: TaskFormState,
  formData: FormData
): Promise<TaskFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.', success: '' };
  }
  const userId = session.user.id;

  const taskId = String(formData.get('taskId') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();

  if (!taskId) {
    return { error: 'Task is missing.', success: '' };
  }

  if (description.length > 1000) {
    return { error: 'Description must be 1000 characters or fewer.', success: '' };
  }

  try {
    const updated = await prisma.task.updateMany({
      where: { id: taskId, project: { ownerId: userId } },
      data: { description: description || null },
    });

    if (updated.count === 0) {
      return { error: 'Task not found.', success: '' };
    }
  } catch (error) {
    logger.error(`[tasks] description update failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not save the description.', success: '' };
  }

  revalidateTaskViews();
  return { error: '', success: 'Description saved.' };
}

export async function addTaskCommentAction(
  _previousState: CommentFormState,
  formData: FormData
): Promise<CommentFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in.', comment: null };
  }
  const userId = session.user.id;

  const taskId = String(formData.get('taskId') ?? '').trim();
  const body = String(formData.get('body') ?? '').trim();

  if (!taskId) {
    return { error: 'Task is missing.', comment: null };
  }

  if (!body) {
    return { error: 'Comment cannot be empty.', comment: null };
  }

  if (body.length > 1000) {
    return { error: 'Comment must be 1000 characters or fewer.', comment: null };
  }

  try {
    const comment = await prisma.$transaction(async (tx) => {
      // Ownership check is embedded in the WHERE clause via the project relation.
      // findFirst returns null (not throws) so we can branch cleanly.
      const owned = await tx.task.findFirst({
        where: { id: taskId, project: { ownerId: userId } },
        select: { id: true },
      });

      if (!owned) return null;

      const created = await tx.comment.create({
        data: { taskId, authorId: userId, body },
        select: { id: true, authorId: true, body: true },
      });

      await tx.activityLog.create({
        data: {
          taskId,
          actorId: userId,
          action: 'commented on this task',
          metadata: { commentId: created.id },
        },
      });

      return created;
    });

    if (!comment) {
      return { error: 'Task not found.', comment: null };
    }

    revalidateTaskViews();
    return {
      error: '',
      comment: {
        id: comment.id,
        user: comment.authorId,
        text: comment.body,
        time: 'just now',
      },
    };
  } catch (error) {
    logger.error(`[tasks] comment create failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not add the comment.', comment: null };
  }
}
