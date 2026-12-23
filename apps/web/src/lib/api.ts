import type {
  CreateTaskInput,
  Project,
  Task,
  TaskPriority,
  TaskStatus,
  UpdateTaskInput,
  Workspace,
  WorkspaceMember,
} from "@taskflow/shared";

const API_BASE = process.env.NEXT_PUBLIC_API_URL ?? "/api";

export interface TaskFilters {
  search?: string;
  status?: TaskStatus | "ALL";
  priority?: TaskPriority | "ALL";
  projectId?: string | "ALL";
}

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export function fetchWorkspaces(): Promise<Workspace[]> {
  return requestJson<Workspace[]>(`${API_BASE}/workspaces`);
}

export function fetchProjects(workspaceId: string): Promise<Project[]> {
  return requestJson<Project[]>(`${API_BASE}/workspaces/${workspaceId}/projects`);
}

export function fetchMembers(workspaceId: string): Promise<WorkspaceMember[]> {
  return requestJson<WorkspaceMember[]>(`${API_BASE}/workspaces/${workspaceId}/members`);
}

export function fetchTasks(workspaceId: string, filters: TaskFilters = {}): Promise<Task[]> {
  const params = new URLSearchParams();
  if (filters.search) params.set("search", filters.search);
  if (filters.status && filters.status !== "ALL") params.set("status", filters.status);
  if (filters.priority && filters.priority !== "ALL") params.set("priority", filters.priority);
  if (filters.projectId && filters.projectId !== "ALL") params.set("projectId", filters.projectId);
  const query = params.toString();
  return requestJson<Task[]>(
    `${API_BASE}/workspaces/${workspaceId}/tasks${query ? `?${query}` : ""}`,
  );
}

export function createTask(workspaceId: string, input: CreateTaskInput): Promise<Task> {
  return requestJson<Task>(`${API_BASE}/workspaces/${workspaceId}/tasks`, {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateTask(
  workspaceId: string,
  taskId: string,
  input: UpdateTaskInput,
): Promise<Task> {
  return requestJson<Task>(`${API_BASE}/workspaces/${workspaceId}/tasks/${taskId}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteTask(workspaceId: string, taskId: string): Promise<{ ok: true }> {
  return requestJson<{ ok: true }>(`${API_BASE}/workspaces/${workspaceId}/tasks/${taskId}`, {
    method: "DELETE",
  });
}
