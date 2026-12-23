import { z } from "zod";

export const ROLE_VALUES = ["OWNER", "ADMIN", "MEMBER", "VIEWER"] as const;
export type Role = (typeof ROLE_VALUES)[number];
export const roleSchema = z.enum(ROLE_VALUES);

export const TASK_STATUS_VALUES = ["BACKLOG", "TODO", "IN_PROGRESS", "IN_REVIEW", "DONE"] as const;
export type TaskStatus = (typeof TASK_STATUS_VALUES)[number];
export const taskStatusSchema = z.enum(TASK_STATUS_VALUES);

export const TASK_PRIORITY_VALUES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export type TaskPriority = (typeof TASK_PRIORITY_VALUES)[number];
export const taskPrioritySchema = z.enum(TASK_PRIORITY_VALUES);

export const userSchema = z.object({
  id: z.string(),
  name: z.string().min(1),
  email: z.string().email(),
  avatarUrl: z.string().url().optional(),
  title: z.string().optional(),
});
export type User = z.infer<typeof userSchema>;

export const workspaceSchema = z.object({
  id: z.string(),
  name: z.string().min(2).max(60),
  slug: z.string().min(2).max(40),
  plan: z.enum(["FREE", "PRO", "ENTERPRISE"]),
  role: roleSchema,
  memberCount: z.number().int().nonnegative(),
  accentColor: z.string(),
});
export type Workspace = z.infer<typeof workspaceSchema>;

export const projectSchema = z.object({
  id: z.string(),
  workspaceId: z.string(),
  key: z.string().min(2).max(6),
  name: z.string().min(2).max(80),
  description: z.string().max(300).optional(),
  color: z.string(),
  taskCount: z.number().int().nonnegative(),
});
export type Project = z.infer<typeof projectSchema>;

export const taskSchema = z.object({
  id: z.string(),
  code: z.string(),
  workspaceId: z.string(),
  projectId: z.string(),
  title: z.string().min(2, "Title must be at least 2 characters").max(140),
  description: z.string().max(2000).default(""),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  assigneeId: z.string().nullable(),
  dueDate: z.string().nullable(),
  labels: z.array(z.string()).default([]),
  createdAt: z.string(),
  updatedAt: z.string(),
});
export type Task = z.infer<typeof taskSchema>;

export const createTaskInputSchema = z.object({
  projectId: z.string().min(1, "Select a project"),
  title: z.string().trim().min(2, "Title must be at least 2 characters").max(140),
  description: z.string().trim().max(2000).optional().default(""),
  status: taskStatusSchema.default("TODO"),
  priority: taskPrioritySchema.default("MEDIUM"),
  assigneeId: z.string().nullable().optional().default(null),
  dueDate: z.string().nullable().optional().default(null),
  labels: z.array(z.string().trim().min(1).max(24)).max(5).optional().default([]),
});
export type CreateTaskInput = z.infer<typeof createTaskInputSchema>;

export const updateTaskInputSchema = createTaskInputSchema.partial();
export type UpdateTaskInput = z.infer<typeof updateTaskInputSchema>;

export const memberSchema = z.object({
  id: z.string(),
  user: userSchema,
  role: roleSchema,
  joinedAt: z.string(),
});
export type WorkspaceMember = z.infer<typeof memberSchema>;

export const TASK_STATUS_META: Record<
  TaskStatus,
  {
    label: string;
    description: string;
    tone: "neutral" | "info" | "warning" | "purple" | "success";
  }
> = {
  BACKLOG: { label: "Backlog", description: "Ideas and queued work", tone: "neutral" },
  TODO: { label: "To Do", description: "Ready to pick up", tone: "info" },
  IN_PROGRESS: { label: "In Progress", description: "Actively being built", tone: "warning" },
  IN_REVIEW: { label: "In Review", description: "Awaiting review or QA", tone: "purple" },
  DONE: { label: "Done", description: "Completed and shipped", tone: "success" },
};

export const TASK_PRIORITY_META: Record<
  TaskPriority,
  { label: string; rank: number; tone: "neutral" | "info" | "warning" | "danger" }
> = {
  LOW: { label: "Low", rank: 1, tone: "neutral" },
  MEDIUM: { label: "Medium", rank: 2, tone: "info" },
  HIGH: { label: "High", rank: 3, tone: "warning" },
  URGENT: { label: "Urgent", rank: 4, tone: "danger" },
};
