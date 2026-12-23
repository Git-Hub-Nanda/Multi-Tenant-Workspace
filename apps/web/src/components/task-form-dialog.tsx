"use client";

import * as React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  TASK_PRIORITY_META,
  TASK_PRIORITY_VALUES,
  TASK_STATUS_META,
  TASK_STATUS_VALUES,
  createTaskInputSchema,
  type CreateTaskInput,
  type Project,
  type Task,
  type WorkspaceMember,
} from "@taskflow/shared";
import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  NativeSelect,
  Textarea,
} from "@taskflow/ui";
import { Trash2 } from "lucide-react";
import { useForm } from "react-hook-form";
import type { z } from "zod";

type TaskFormValues = z.input<typeof createTaskInputSchema>;

interface TaskFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  projects: Project[];
  members: WorkspaceMember[];
  initialTask?: Task | null;
  defaultProjectId?: string;
  isSubmitting?: boolean;
  isDeleting?: boolean;
  onSubmit: (values: CreateTaskInput) => Promise<void>;
  onDelete?: (taskId: string) => Promise<void>;
}

export function TaskFormDialog({
  open,
  onOpenChange,
  projects,
  members,
  initialTask,
  defaultProjectId,
  isSubmitting = false,
  isDeleting = false,
  onSubmit,
  onDelete,
}: TaskFormDialogProps) {
  const isEditing = Boolean(initialTask);

  const form = useForm<TaskFormValues, unknown, CreateTaskInput>({
    resolver: zodResolver(createTaskInputSchema),
    defaultValues: {
      projectId: initialTask?.projectId ?? defaultProjectId ?? projects[0]?.id ?? "",
      title: initialTask?.title ?? "",
      description: initialTask?.description ?? "",
      status: initialTask?.status ?? "TODO",
      priority: initialTask?.priority ?? "MEDIUM",
      assigneeId: initialTask?.assigneeId ?? null,
      dueDate: initialTask?.dueDate ?? "",
      labels: initialTask?.labels ?? [],
    },
  });

  React.useEffect(() => {
    if (open) {
      form.reset({
        projectId: initialTask?.projectId ?? defaultProjectId ?? projects[0]?.id ?? "",
        title: initialTask?.title ?? "",
        description: initialTask?.description ?? "",
        status: initialTask?.status ?? "TODO",
        priority: initialTask?.priority ?? "MEDIUM",
        assigneeId: initialTask?.assigneeId ?? null,
        dueDate: initialTask?.dueDate ?? "",
        labels: initialTask?.labels ?? [],
      });
    }
  }, [open, initialTask, defaultProjectId, projects, form]);

  const handleValidSubmit = async (values: CreateTaskInput) => {
    await onSubmit({
      ...values,
      assigneeId: values.assigneeId ? values.assigneeId : null,
      dueDate: values.dueDate ? values.dueDate : null,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent variant="drawer" aria-describedby="task-dialog-desc">
        <DialogHeader>
          <DialogTitle>{isEditing ? `Edit ${initialTask?.code}` : "Create task"}</DialogTitle>
          <DialogDescription id="task-dialog-desc">
            {isEditing
              ? "Update task details, status, priority, or assignee."
              : "Add a new task to the current workspace."}
          </DialogDescription>
        </DialogHeader>

        <form
          onSubmit={form.handleSubmit(handleValidSubmit)}
          className="mt-6 flex flex-1 flex-col gap-4"
          noValidate
        >
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="task-title">Title</Label>
            <Input
              id="task-title"
              placeholder="e.g. Implement Redis cache invalidation"
              aria-invalid={Boolean(form.formState.errors.title)}
              {...form.register("title")}
            />
            {form.formState.errors.title ? (
              <p role="alert" className="text-xs text-[rgb(var(--danger))]">
                {form.formState.errors.title.message}
              </p>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <Label htmlFor="task-description">Description</Label>
            <Textarea
              id="task-description"
              placeholder="Add acceptance criteria, links, or technical notes..."
              {...form.register("description")}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="task-project">Project</Label>
              <NativeSelect
                id="task-project"
                aria-invalid={Boolean(form.formState.errors.projectId)}
                {...form.register("projectId")}
              >
                {projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.key} — {p.name}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="task-assignee">Assignee</Label>
              <NativeSelect id="task-assignee" {...form.register("assigneeId")}>
                <option value="">Unassigned</option>
                {members.map((m) => (
                  <option key={m.user.id} value={m.user.id}>
                    {m.user.name}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="task-status">Status</Label>
              <NativeSelect id="task-status" {...form.register("status")}>
                {TASK_STATUS_VALUES.map((status) => (
                  <option key={status} value={status}>
                    {TASK_STATUS_META[status].label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="task-priority">Priority</Label>
              <NativeSelect id="task-priority" {...form.register("priority")}>
                {TASK_PRIORITY_VALUES.map((priority) => (
                  <option key={priority} value={priority}>
                    {TASK_PRIORITY_META[priority].label}
                  </option>
                ))}
              </NativeSelect>
            </div>

            <div className="flex flex-col gap-1.5 sm:col-span-2">
              <Label htmlFor="task-due-date">Due date</Label>
              <Input id="task-due-date" type="date" {...form.register("dueDate")} />
            </div>
          </div>

          <DialogFooter className="mt-auto border-t border-[rgb(var(--border))] pt-4 justify-between">
            <div>
              {isEditing && initialTask && onDelete ? (
                <Button
                  type="button"
                  variant="danger"
                  isLoading={isDeleting}
                  onClick={async () => {
                    await onDelete(initialTask.id);
                    onOpenChange(false);
                  }}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete
                </Button>
              ) : null}
            </div>
            <div className="flex items-center gap-2">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
                Cancel
              </Button>
              <Button type="submit" isLoading={isSubmitting}>
                {isEditing ? "Save changes" : "Create task"}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
