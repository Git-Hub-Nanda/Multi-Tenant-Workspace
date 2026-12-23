import { beforeEach, describe, expect, it } from "vitest";
import {
  createTaskInStore,
  deleteTaskInStore,
  listMembers,
  listProjects,
  listTasks,
  listWorkspaces,
  resetMockStore,
  updateTaskInStore,
} from "@/mocks/store";

describe("mock multi-tenant store", () => {
  beforeEach(() => {
    resetMockStore();
  });

  it("isolates projects, members, and tasks per workspace", () => {
    const workspaces = listWorkspaces();
    expect(workspaces.length).toBe(2);

    const acmeTasks = listTasks("ws-acme");
    const novaTasks = listTasks("ws-nova");
    expect(acmeTasks.every((t) => t.workspaceId === "ws-acme")).toBe(true);
    expect(novaTasks.every((t) => t.workspaceId === "ws-nova")).toBe(true);
    expect(listProjects("ws-nova").length).toBe(1);
    expect(listMembers("ws-acme").length).toBeGreaterThan(listMembers("ws-nova").length);
  });

  it("filters tasks by search, status, priority, and project", () => {
    expect(listTasks("ws-acme", { search: "Redis" }).length).toBeGreaterThan(0);
    expect(listTasks("ws-acme", { status: "DONE" }).every((t) => t.status === "DONE")).toBe(true);
    expect(listTasks("ws-acme", { priority: "URGENT" }).every((t) => t.priority === "URGENT")).toBe(
      true,
    );
    expect(
      listTasks("ws-acme", { projectId: "proj-api" }).every((t) => t.projectId === "proj-api"),
    ).toBe(true);
  });

  it("creates, updates, and deletes a task within its workspace", () => {
    const created = createTaskInStore("ws-acme", {
      projectId: "proj-web",
      title: "Add bundle analyzer threshold",
      priority: "HIGH",
      status: "TODO",
    });
    expect(created.ok).toBe(true);
    if (!created.ok) return;

    // Cannot update task from another workspace
    const crossTenantUpdate = updateTaskInStore("ws-nova", created.data.id, { status: "DONE" });
    expect(crossTenantUpdate.ok).toBe(false);
    expect(crossTenantUpdate.status).toBe(404);

    const updated = updateTaskInStore("ws-acme", created.data.id, { status: "DONE" });
    expect(updated.ok).toBe(true);
    if (updated.ok) expect(updated.data.status).toBe("DONE");

    // Cross-tenant delete denied
    expect(deleteTaskInStore("ws-nova", created.data.id).ok).toBe(false);
    expect(deleteTaskInStore("ws-acme", created.data.id).ok).toBe(true);
  });

  it("rejects invalid payloads and missing projects", () => {
    const invalid = createTaskInStore("ws-acme", { projectId: "proj-web", title: "x" });
    expect(invalid.ok).toBe(false);
    expect(invalid.status).toBe(400);

    const wrongWorkspaceProject = createTaskInStore("ws-nova", {
      projectId: "proj-web",
      title: "Should fail",
    });
    expect(wrongWorkspaceProject.ok).toBe(false);
    expect(wrongWorkspaceProject.status).toBe(404);
  });
});
