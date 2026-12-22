import { HttpErrorResponse, HttpInterceptorFn, HttpResponse } from '@angular/common/http';
import { delay, of, throwError } from 'rxjs';
import { NewProject, NewTask, Project, Task } from './task.model';
import { MOCK_DB } from './mock-db';

const TASKS_KEY = 'mock-tasks';
const PROJECTS_KEY = 'mock-projects';

/** Stands in for the real API. Remove it from app.config.ts once a backend exists. */
export const mockBackendInterceptor: HttpInterceptorFn = (req, next) => {
  const projectMatch = req.url.match(/\/projects(?:\/(\d+))?$/);
  if (projectMatch) {
    if (!req.headers.has('Authorization')) return fail(401, 'Please sign in again.');
    return handleProjects(req.method, projectMatch[1], req.body);
  }
  const taskMatch = req.url.match(/\/tasks(?:\/(\d+))?$/);
  if (taskMatch) {
    if (!req.headers.has('Authorization')) return fail(401, 'Please sign in again.');
    return handleTasks(req.method, taskMatch[1], req.body);
  }
  if (!req.url.endsWith('/auth/login')) return next(req);

  const { username, password } = req.body as { username: string; password: string };
  const user = MOCK_DB.auth.users.find(
    (u) => u.username === username && u.password === password,
  );

  if (!user) {
    return throwError(
      () =>
        new HttpErrorResponse({
          status: 401,
          error: { error: MOCK_DB.uiConfig.toasts.loginError },
        }),
    );
  }

  const payload = {
    sub: '1',
    name: user.displayName,
    role: 'user',
    exp: Math.floor(Date.now() / 1000) + 3600,
  };

  return of(
    new HttpResponse({
      body: { access_token: `mock.${btoa(JSON.stringify(payload))}.sig`, token_type: 'bearer' },
    }),
  ).pipe(delay(400));
};

function handleTasks(method: string, id: string | undefined, body: unknown) {
  const tasks = readTasks();

  if (method === 'GET' && !id) return ok(tasks);

  if (method === 'POST' && !id) {
    const nextId = Math.max(0, ...tasks.map((t) => t.id)) + 1;
    const created: Task = { ...(body as NewTask), id: nextId };
    saveTasks([...tasks, created]);
    return ok(created);
  }

  const existing = tasks.find((t) => t.id === Number(id));
  if (!existing) return fail(404, 'Task not found.');
  if (method === 'GET') return ok(existing);

  if (method === 'DELETE') {
    saveTasks(tasks.filter((t) => t.id !== existing.id));
    return ok(null);
  }

  if (method === 'PUT') {
    const saved: Task = { ...(body as Task), id: existing.id };
    saveTasks(tasks.map((t) => (t.id === saved.id ? saved : t)));
    return ok(saved);
  }

  return fail(405, 'Not supported.');
}

function readTasks(): Task[] {
  try {
    const saved = localStorage.getItem(TASKS_KEY);
    return saved ? (JSON.parse(saved) as Task[]) : MOCK_DB.tasks;
  } catch {
    return MOCK_DB.tasks;
  }
}

function saveTasks(tasks: Task[]): void {
  localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
}

function ok<T>(body: T) {
  return of(new HttpResponse({ body })).pipe(delay(300));
}

function fail(status: number, message: string) {
  return throwError(() => new HttpErrorResponse({ status, error: { error: message } }));
}

function handleProjects(method: string, id: string | undefined, body: unknown) {
  const projects = readProjects();

  if (method === 'GET' && !id) return ok(projects);

  if (method === 'POST' && !id) {
    const nextId = Math.max(0, ...projects.map((p) => p.projectId)) + 1;
    const created: Project = { ...(body as NewProject), projectId: nextId };
    saveProjects([...projects, created]);
    return ok(created);
  }

  const existing = projects.find((p) => p.projectId === Number(id));
  if (!existing) return fail(404, 'Project not found.');
  if (method === 'GET') return ok(existing);

  if (method === 'PUT') {
    const saved: Project = { ...(body as Project), projectId: existing.projectId };
    saveProjects(projects.map((p) => (p.projectId === saved.projectId ? saved : p)));
    return ok(saved);
  }

  return fail(405, 'Not supported.');
}

function readProjects(): Project[] {
  try {
    const saved = localStorage.getItem(PROJECTS_KEY);
    return saved ? (JSON.parse(saved) as Project[]) : MOCK_DB.projects;
  } catch {
    return MOCK_DB.projects;
  }
}

function saveProjects(projects: Project[]): void {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
}
