'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { auth } from '@/lib/auth';
import prisma from '@/lib/prisma';
import { revalidateTaskViews } from '@/lib/task-revalidation';

export interface CreateProjectFormState {
  error: string;
}

export interface DeleteProjectFormState {
  error: string;
  success: string;
}

const PROJECT_COLORS = new Set([
  '#5B5BD6',
  '#16A34A',
  '#D97706',
  '#DC2626',
  '#7C3AED',
  '#0891B2',
]);

export async function createProjectAction(
  _previousState: CreateProjectFormState,
  formData: FormData
): Promise<CreateProjectFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in to create a project.' };
  }

  const name = String(formData.get('name') ?? '').trim();
  const description = String(formData.get('description') ?? '').trim();
  const requestedColor = String(formData.get('color') ?? '').trim();
  const color = PROJECT_COLORS.has(requestedColor) ? requestedColor : '#5B5BD6';

  if (!name) {
    return { error: 'Project name is required.' };
  }

  if (name.length > 80) {
    return { error: 'Project name must be 80 characters or fewer.' };
  }

  if (description.length > 200) {
    return { error: 'Description must be 200 characters or fewer.' };
  }

  let projectId: string;

  try {
    const project = await prisma.project.create({
      data: {
        name,
        description: description || null,
        color,
        ownerId: session.user.id,
      },
      select: { id: true },
    });
    projectId = project.id;
  } catch (error) {
    console.error(`[projects] create failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not create the project. Please try again.' };
  }

  revalidatePath('/projects');
  revalidatePath('/dashboard');
  revalidatePath('/project-board');
  redirect(`/project-board?id=${projectId}`);
}

export async function deleteProjectAction(
  _previousState: DeleteProjectFormState,
  formData: FormData,
): Promise<DeleteProjectFormState> {
  const session = await auth();
  if (!session?.user?.id) {
    return { error: 'You must be logged in to delete a project.', success: '' };
  }

  const projectId = String(formData.get('projectId') ?? '').trim();
  if (!projectId) {
    return { error: 'Project is missing.', success: '' };
  }

  const project = await prisma.project.findFirst({
    where: { id: projectId, ownerId: session.user.id },
    select: { id: true, name: true },
  });

  if (!project) {
    return { error: 'Project not found.', success: '' };
  }

  try {
    await prisma.project.delete({ where: { id: project.id } });
  } catch (error) {
    console.error(`[projects] delete failed: ${error instanceof Error ? error.message : 'unknown error'}`);
    return { error: 'Could not delete the project. Please try again.', success: '' };
  }

  revalidateTaskViews();
  revalidatePath('/inbox');

  return { error: '', success: `"${project.name}" deleted.` };
}
