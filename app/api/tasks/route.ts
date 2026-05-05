import { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import prisma from "@/lib/prisma";
import { canAccessProject, canAccessTask } from "@/lib/queries";
import { revalidateTaskViews } from "@/lib/task-revalidation";
import {
  jsonError,
  parseCreateDueDate,
  parseOptionalId,
  parseOptionalPosition,
  parseOptionalTaskPriority,
  parseOptionalTaskStatus,
  parseRequiredId,
  parseTaskDescription,
  parseTaskTitle,
  readJsonObject,
} from "@/lib/task-api-validation";

// GET /api/tasks — list tasks with optional query filters
// Query params: projectId, status, priority, assigneeId
export async function GET(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = request.nextUrl;
  const projectIdResult = parseOptionalId(searchParams.get("projectId") ?? undefined, "projectId");
  if (!projectIdResult.ok) return jsonError(projectIdResult.error);

  const statusResult = parseOptionalTaskStatus(searchParams.get("status") ?? undefined);
  if (!statusResult.ok) return jsonError(statusResult.error);

  const priorityResult = parseOptionalTaskPriority(searchParams.get("priority") ?? undefined);
  if (!priorityResult.ok) return jsonError(priorityResult.error);

  const assigneeIdResult = parseOptionalId(searchParams.get("assigneeId") ?? undefined, "assigneeId");
  if (!assigneeIdResult.ok) return jsonError(assigneeIdResult.error);

  const projectId = projectIdResult.value ?? undefined;
  const status = statusResult.value;
  const priority = priorityResult.value;
  const assigneeId = assigneeIdResult.value ?? undefined;

  const tasks = await prisma.task.findMany({
    where: {
      project: { ownerId: session.user.id },
      ...(projectId && { projectId }),
      ...(status && { status }),
      ...(priority && { priority }),
      ...(assigneeId && { assignees: { some: { userId: assigneeId } } }),
    },
    include: {
      project: { select: { id: true, name: true, color: true } },
      creator: { select: { id: true, name: true, avatarUrl: true } },
      assignees: {
        include: { user: { select: { id: true, name: true, avatarUrl: true } } },
      },
      labels: { include: { label: true } },
      _count: { select: { subtasks: true, comments: true } },
    },
    orderBy: [{ position: "asc" }, { createdAt: "desc" }],
  });

  return Response.json(tasks);
}

// POST /api/tasks — create a new task
export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const bodyResult = await readJsonObject(request);
  if (!bodyResult.ok) return jsonError(bodyResult.error);

  const body = bodyResult.value;

  const titleResult = parseTaskTitle(body.title, true);
  if (!titleResult.ok) return jsonError(titleResult.error);
  if (!titleResult.value) return jsonError("Task title is required.");

  const descriptionResult = parseTaskDescription(body.description);
  if (!descriptionResult.ok) return jsonError(descriptionResult.error);

  const projectIdResult = parseRequiredId(body.projectId, "projectId");
  if (!projectIdResult.ok) return jsonError(projectIdResult.error);

  const statusResult = parseOptionalTaskStatus(body.status);
  if (!statusResult.ok) return jsonError(statusResult.error);

  const priorityResult = parseOptionalTaskPriority(body.priority);
  if (!priorityResult.ok) return jsonError(priorityResult.error);

  const dueDateResult = parseCreateDueDate(body.dueDate);
  if (!dueDateResult.ok) return jsonError(dueDateResult.error);

  const parentTaskIdResult = parseOptionalId(body.parentTaskId, "parentTaskId");
  if (!parentTaskIdResult.ok) return jsonError(parentTaskIdResult.error);

  const positionResult = parseOptionalPosition(body.position);
  if (!positionResult.ok) return jsonError(positionResult.error);

  const title = titleResult.value;
  const description = descriptionResult.value ?? null;
  const projectId = projectIdResult.value;
  const status = statusResult.value ?? "todo";
  const priority = priorityResult.value ?? "medium";
  const dueDate = dueDateResult.value;
  const parentTaskId = parentTaskIdResult.value ?? undefined;
  const position = positionResult.value ?? 0;

  const canCreateInProject = await canAccessProject(projectId, session.user.id);
  if (!canCreateInProject) {
    return Response.json({ error: "Project not found" }, { status: 404 });
  }

  if (parentTaskId) {
    const canUseParent = await canAccessTask(parentTaskId, session.user.id);
    if (!canUseParent) {
      return Response.json({ error: "Parent task not found" }, { status: 404 });
    }
  }

  try {
    const task = await prisma.task.create({
      data: {
        title,
        description,
        status,
        priority,
        dueDate,
        projectId,
        creatorId: session.user.id,
        parentTaskId,
        position,
        assignees: {
          create: { userId: session.user.id },
        },
        activityLogs: {
          create: {
            actorId: session.user.id,
            action: "created this task",
            metadata: {},
          },
        },
      },
      include: {
        project: { select: { id: true, name: true, color: true } },
        creator: { select: { id: true, name: true, avatarUrl: true } },
      },
    });

    revalidateTaskViews();
    return Response.json(task, { status: 201 });
  } catch (error) {
    console.error(`[api/tasks] create failed: ${error instanceof Error ? error.message : "unknown error"}`);
    return Response.json({ error: "Could not create the task." }, { status: 500 });
  }
}
