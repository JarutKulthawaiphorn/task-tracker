import 'server-only';

export interface TaskDueSoonEmailTask {
  title: string;
  projectName: string;
  priority: string;
  dueDate: Date;
}

export interface TaskDueSoonEmailInput {
  name: string;
  appUrl: string;
  tasks: TaskDueSoonEmailTask[];
}

export interface EmailContent {
  subject: string;
  text: string;
  html: string;
}

export function buildTaskDueSoonEmail({ name, appUrl, tasks }: TaskDueSoonEmailInput): EmailContent {
  const safeName = escapeHtml(name);
  const safeAppUrl = escapeHtml(appUrl);
  const taskWord = tasks.length === 1 ? 'task is' : 'tasks are';
  const subject = tasks.length === 1 ? '1 Taskr task is due today' : `${tasks.length} Taskr tasks are due today`;

  const taskLines = tasks.map((task) => {
    const duePretty = task.dueDate.toLocaleString();
    return `- ${task.title} (${task.projectName}) - ${task.priority} priority, due ${duePretty}`;
  });

  const taskItems = tasks.map((task) => {
    const duePretty = task.dueDate.toLocaleString();
    return [
      '<li>',
      `<strong>${escapeHtml(task.title)}</strong>`,
      `<br />Project: ${escapeHtml(task.projectName)}`,
      `<br />Priority: ${escapeHtml(task.priority)}`,
      `<br />Due: ${escapeHtml(duePretty)}`,
      '</li>',
    ].join('');
  });

  const text = [
    `Hi ${name},`,
    '',
    `The following ${taskWord} due today:`,
    '',
    ...taskLines,
    '',
    `Open Taskr: ${appUrl}`,
    '',
    '- Taskr',
  ].join('\n');

  const html = [
    `<p>Hi ${safeName},</p>`,
    `<p>The following ${taskWord} due today:</p>`,
    `<ul>${taskItems.join('')}</ul>`,
    `<p><a href="${safeAppUrl}">Open Taskr</a></p>`,
    '<p>- Taskr</p>',
  ].join('\n');

  return { subject, text, html };
}

const HTML_ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}
