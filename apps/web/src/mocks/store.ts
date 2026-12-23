import {
  createTaskInputSchema,
  updateTaskInputSchema,
  type Project,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type Workspace,
  type WorkspaceMember,
} from "@taskflow/shared";
import { SEED_MEMBERS, SEED_PROJECTS, SEED_TASKS, SEED_WORKSPACES } from "./data";

// Use globalThis so Next.js dev HMR keeps consistent in-memory state across API routes.
interface MockState {
  workspaces: Workspace[];
  projects: Project[];
  tasks: Task[];
  members: Record<string, WorkspaceMember[]>;
}

const globalForStore = globalThis as unknown as { __taskflowMockState?: MockState };

function createInitialState(): MockState {
  return {
    workspaces: structuredClone(SEED_WORKSPACES),
    projects: structuredClone(SEED_PROJECTS),
    tasks: structuredClone(SEED_TASKS),
    members: structuredClone(SEED_MEMBERS),
  };
}

function getState(): MockState {
  if (!globalForStore.__taskflowMockState) {
    globalForStore.__taskflowMockState = createInitialState();
  }
  return globalForStore.__taskflowMockState;
}

export function resetMockStore() {
  globalForStore.__taskflowMockState = createInitialState();
}

export function listWorkspaces(): Workspace[] {
  return getState().workspaces;
}

export function listProjects(workspaceId: string): Project[] {
  const state = getState();
  return state.projects
    .filter((p) => p.workspaceId === workspaceId)
    .map((p) => ({
      ...p,
      taskCount: state.tasks.filter((t) => t.projectId === p.id).length,
    }));
}

export function listMembers(workspaceId: string): WorkspaceMember[] {
  return getState().members[workspaceId] ?? [];
}

export interface ListTaskQuery {
  search?: string | null;
  status?: TaskStatus | "ALL" | string | null;
  priority?: TaskPriority | "ALL" | string | null;
  projectId?: string | "ALL" | null;
}

export function listTasks(workspaceId: string, query: ListTaskQuery = {}): Task[] {
  let filtered = getState().tasks.filter((t) => t.workspaceId === workspaceId);
  const search = query.search?.trim().toLowerCase() ?? "";
  if (search) {
    filtered = filtered.filter(
      (t) =>
        t.title.toLowerCase().includes(search) ||
        t.code.toLowerCase().includes(search) ||
        t.description.toLowerCase().includes(search) ||
        t.labels.some((l) => l.toLowerCase().includes(search)),
    );
  }
  if (query.status && query.status !== "ALL") {
    filtered = filtered.filter((t) => t.status === query.status);
  }
  if (query.priority && query.priority !== "ALL") {
    filtered = filtered.filter((t) => t.priority === query.priority);
  }
  if (query.projectId && query.projectId !== "ALL") {
    filtered = filtered.filter((t) => t.projectId === query.projectId);
  }
  return filtered;
}

export function createTaskInStore(workspaceId: string, body: unknown) {
  const parsed = createTaskInputSchema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: { message: "Invalid task payload", issues: parsed.error.flatten() },
    };
  }
  const state = getState();
  const project = state.projects.find(
    (p) => p.id === parsed.data.projectId && p.workspaceId === workspaceId,
  );
  if (!project) {
    return {
      ok: false as const,
      status: 404,
      error: { message: "Project not found in workspace" },
    };
  }

  const nextNumber = state.tasks.filter((t) => t.projectId === project.id).length + 101;
  const now = new Date().toISOString();
  const created: Task = {
    id: `t-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    code: `${project.key}-${nextNumber}`,
    workspaceId,
    projectId: parsed.data.projectId,
    title: parsed.data.title,
    description: parsed.data.description ?? "",
    status: parsed.data.status,
    priority: parsed.data.priority,
    assigneeId: parsed.data.assigneeId ?? null,
    dueDate: parsed.data.dueDate ?? null,
    labels: parsed.data.labels ?? [],
    createdAt: now,
    updatedAt: now,
  };
  state.tasks = [created, ...state.tasks];
  return { ok: true as const, data: created };
}

export function updateTaskInStore(workspaceId: string, taskId: string, body: unknown) {
  const state = getState();
  const index = state.tasks.findIndex((t) => t.id === taskId && t.workspaceId === workspaceId);
  if (index === -1) {
    return { ok: false as const, status: 404, error: { message: "Task not found" } };
  }
  const parsed = updateTaskInputSchema.safeParse(body);
  if (!parsed.success) {
    return {
      ok: false as const,
      status: 400,
      error: { message: "Invalid task update payload", issues: parsed.error.flatten() },
    };
  }
  const existing = state.tasks[index]!;
  const updated: Task = {
    ...existing,
    ...parsed.data,
    updatedAt: new Date().toISOString(),
  };
  state.tasks[index] = updated;
  return { ok: true as const, data: updated };
}

export function deleteTaskInStore(workspaceId: string, taskId: string) {
  const state = getState();
  const before = state.tasks.length;
  state.tasks = state.tasks.filter((t) => !(t.id === taskId && t.workspaceId === workspaceId));
  if (state.tasks.length === before) {
    return { ok: false as const, status: 404, error: { message: "Task not found" } };
  }
  return { ok: true as const, data: { ok: true as const } };
}
