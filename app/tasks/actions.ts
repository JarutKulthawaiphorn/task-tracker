'use server';

import { revalidatePath } from 'next/cache';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { canAccessProject, canAccessTask } from '@/lib/queries';
import type { Comment, TaskPriority, TaskStatus } from '@/types';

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
    await prisma.$transaction(async (tx) => {
      const task = await tx.task.create({
        data: {
          title,
          description: description || null,
          status,
          priority,
          dueDate,
          projectId,
          creatorId: userId,
        },
        select: { id: true },
      });

      await tx.taskAssignee.create({
        data: { taskId: task.id, userId },
      });

      await tx.activityLog.create({
        data: {
          taskId: task.id,
          actorId: userId,
          action: 'created this task',
          metadata: {},
        },
      });
    });
  } catch (error) {
    console.error(`[tasks] create failed: ${error instanceof Error ? error.message : 'unknown error'}`);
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

  const canUpdateTask = await canAccessTask(taskId, userId);
  if (!canUpdateTask) {
    return { error: 'Task not found.' };
  }

  try {
    await prisma.$transaction([
      prisma.task.update({
        where: { id: taskId },
        data: { status },
      }),
      prisma.activityLog.create({
        data: {
          taskId,
          actorId: userId,
          action: `changed status to ${status.replace('_', ' ')}`,
          metadata: { status },
        },
      }),
    ]);
  } catch (error) {
    console.error(`[tasks] status update failed: ${error instanceof Error ? error.message : 'unknown error'}`);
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

  const canUpdateTask = await canAccessTask(taskId, userId);
  if (!canUpdateTask) {
    return { error: 'Task not found.' };
  }

  try {
    await prisma.task.update({
      where: { id: taskId },
      data: { priority },
    });
  } catch (error) {
    console.error(`[tasks] priority update failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not update the task priority.' };
  }

  revalidateTaskViews();
  return { error: '' };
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

  const canUpdateTask = await canAccessTask(taskId, userId);
  if (!canUpdateTask) {
    return { error: 'Task not found.', success: '' };
  }

  try {
    await prisma.task.update({
      where: { id: taskId },
      data: { description: description || null },
    });
  } catch (error) {
    console.error(`[tasks] description update failed: ${error instanceof Error ? error.message : 'unknown error'}`);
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

  const canComment = await canAccessTask(taskId, userId);
  if (!canComment) {
    return { error: 'Task not found.', comment: null };
  }

  try {
    const comment = await prisma.$transaction(async (tx) => {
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
    console.error(`[tasks] comment create failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not add the comment.', comment: null };
  }
}
