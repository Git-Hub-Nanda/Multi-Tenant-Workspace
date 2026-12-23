import { http, HttpResponse } from "msw";
import {
  createTaskInStore,
  deleteTaskInStore,
  listMembers,
  listProjects,
  listTasks,
  listWorkspaces,
  resetMockStore,
  updateTaskInStore,
} from "./store";

export { resetMockStore };

export const handlers = [
  http.get("/api/workspaces", () => HttpResponse.json(listWorkspaces())),

  http.get("/api/workspaces/:workspaceId/projects", ({ params }) =>
    HttpResponse.json(listProjects(String(params.workspaceId))),
  ),

  http.get("/api/workspaces/:workspaceId/members", ({ params }) =>
    HttpResponse.json(listMembers(String(params.workspaceId))),
  ),

  http.get("/api/workspaces/:workspaceId/tasks", ({ params, request }) => {
    const url = new URL(request.url);
    return HttpResponse.json(
      listTasks(String(params.workspaceId), {
        search: url.searchParams.get("search"),
        status: url.searchParams.get("status"),
        priority: url.searchParams.get("priority"),
        projectId: url.searchParams.get("projectId"),
      }),
    );
  }),

  http.post("/api/workspaces/:workspaceId/tasks", async ({ params, request }) => {
    const body = await request.json();
    const result = createTaskInStore(String(params.workspaceId), body);
    if (!result.ok) {
      return HttpResponse.json(result.error, { status: result.status });
    }
    return HttpResponse.json(result.data, { status: 201 });
  }),

  http.patch("/api/workspaces/:workspaceId/tasks/:taskId", async ({ params, request }) => {
    const body = await request.json();
    const result = updateTaskInStore(String(params.workspaceId), String(params.taskId), body);
    if (!result.ok) {
      return HttpResponse.json(result.error, { status: result.status });
    }
    return HttpResponse.json(result.data);
  }),

  http.delete("/api/workspaces/:workspaceId/tasks/:taskId", ({ params }) => {
    const result = deleteTaskInStore(String(params.workspaceId), String(params.taskId));
    if (!result.ok) {
      return HttpResponse.json(result.error, { status: result.status });
    }
    return HttpResponse.json(result.data);
  }),
];
