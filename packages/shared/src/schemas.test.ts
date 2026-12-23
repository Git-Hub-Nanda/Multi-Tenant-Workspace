import { describe, expect, it } from "vitest";
import {
  TASK_PRIORITY_META,
  TASK_STATUS_META,
  createTaskInputSchema,
  taskSchema,
  workspaceSchema,
} from "./schemas";

describe("@taskflow/shared schemas", () => {
  it("validates a minimal create task payload and applies defaults", () => {
    const parsed = createTaskInputSchema.parse({
      projectId: "proj-web",
      title: "  Ship design system  ",
    });

    expect(parsed.title).toBe("Ship design system");
    expect(parsed.status).toBe("TODO");
    expect(parsed.priority).toBe("MEDIUM");
    expect(parsed.assigneeId).toBeNull();
    expect(parsed.labels).toEqual([]);
  });

  it("rejects titles shorter than 2 characters", () => {
    const result = createTaskInputSchema.safeParse({
      projectId: "proj-web",
      title: "a",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty projectId", () => {
    const result = createTaskInputSchema.safeParse({
      projectId: "",
      title: "Valid task title",
    });
    expect(result.success).toBe(false);
  });

  it("validates full task and workspace objects", () => {
    const ws = workspaceSchema.parse({
      id: "ws-1",
      name: "Acme Cloud",
      slug: "acme-cloud",
      plan: "PRO",
      role: "OWNER",
      memberCount: 5,
      accentColor: "#2563eb",
    });
    expect(ws.role).toBe("OWNER");

    const task = taskSchema.parse({
      id: "t-1",
      code: "WEB-101",
      workspaceId: "ws-1",
      projectId: "proj-1",
      title: "Set up CI",
      status: "IN_PROGRESS",
      priority: "HIGH",
      assigneeId: null,
      dueDate: "2026-12-30",
      createdAt: "2026-12-01T00:00:00Z",
      updatedAt: "2026-12-02T00:00:00Z",
    });
    expect(task.labels).toEqual([]);
  });

  it("exposes metadata for every status and priority", () => {
    expect(TASK_STATUS_META.DONE.tone).toBe("success");
    expect(TASK_PRIORITY_META.URGENT.rank).toBeGreaterThan(TASK_PRIORITY_META.LOW.rank);
  });
});
