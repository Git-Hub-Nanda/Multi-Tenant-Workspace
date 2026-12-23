"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  TASK_PRIORITY_META,
  TASK_PRIORITY_VALUES,
  TASK_STATUS_META,
  TASK_STATUS_VALUES,
  type CreateTaskInput,
  type Project,
  type Task,
  type TaskPriority,
  type TaskStatus,
  type Workspace,
  type WorkspaceMember,
} from "@taskflow/shared";
import {
  Avatar,
  Badge,
  Button,
  Card,
  CardContent,
  EmptyState,
  Input,
  NativeSelect,
  Skeleton,
  cn,
} from "@taskflow/ui";
import {
  Calendar,
  CheckCircle2,
  Columns3,
  Layers,
  List,
  Menu,
  Palette,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import {
  createTask,
  deleteTask,
  fetchMembers,
  fetchProjects,
  fetchTasks,
  fetchWorkspaces,
  updateTask,
} from "@/lib/api";
import { ThemeToggle } from "./theme-toggle";

const TaskFormDialog = dynamic(
  () => import("./task-form-dialog").then((mod) => mod.TaskFormDialog),
  { ssr: false },
);

const DesignSystemShowcase = dynamic(
  () => import("./design-system-showcase").then((mod) => mod.DesignSystemShowcase),
  {
    loading: () => (
      <div className="grid gap-5 lg:grid-cols-2">
        <Skeleton className="h-48 w-full lg:col-span-2" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    ),
  },
);

type ActiveView = "board" | "list" | "team" | "design-system";

interface WorkspaceAppProps {
  initialWorkspaces: Workspace[];
  initialProjects: Project[];
  initialMembers: WorkspaceMember[];
  initialTasks: Task[];
}

export function WorkspaceApp({
  initialWorkspaces,
  initialProjects,
  initialMembers,
  initialTasks,
}: WorkspaceAppProps) {
  const queryClient = useQueryClient();
  const [workspaceId, setWorkspaceId] = React.useState(initialWorkspaces[0]?.id ?? "ws-acme");
  const [view, setView] = React.useState<ActiveView>("board");
  const [search, setSearch] = React.useState("");
  const [statusFilter, setStatusFilter] = React.useState<TaskStatus | "ALL">("ALL");
  const [priorityFilter, setPriorityFilter] = React.useState<TaskPriority | "ALL">("ALL");
  const [projectFilter, setProjectFilter] = React.useState<string | "ALL">("ALL");
  const [mobileNavOpen, setMobileNavOpen] = React.useState(false);

  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editingTask, setEditingTask] = React.useState<Task | null>(null);

  const isInitialWorkspace = workspaceId === initialWorkspaces[0]?.id;

  const workspacesQuery = useQuery({
    queryKey: ["workspaces"],
    queryFn: fetchWorkspaces,
    initialData: initialWorkspaces,
  });

  const projectsQuery = useQuery({
    queryKey: ["projects", workspaceId],
    queryFn: () => fetchProjects(workspaceId),
    initialData: isInitialWorkspace ? initialProjects : undefined,
  });

  const membersQuery = useQuery({
    queryKey: ["members", workspaceId],
    queryFn: () => fetchMembers(workspaceId),
    initialData: isInitialWorkspace ? initialMembers : undefined,
  });

  const hasActiveFilters =
    Boolean(search.trim()) ||
    statusFilter !== "ALL" ||
    priorityFilter !== "ALL" ||
    projectFilter !== "ALL";

  const tasksQuery = useQuery({
    queryKey: ["tasks", workspaceId, search, statusFilter, priorityFilter, projectFilter],
    queryFn: () =>
      fetchTasks(workspaceId, {
        search: search.trim() || undefined,
        status: statusFilter,
        priority: priorityFilter,
        projectId: projectFilter,
      }),
    initialData: isInitialWorkspace && !hasActiveFilters ? initialTasks : undefined,
  });

  const invalidateWorkspaceData = () => {
    void queryClient.invalidateQueries({ queryKey: ["tasks", workspaceId] });
    void queryClient.invalidateQueries({ queryKey: ["projects", workspaceId] });
  };

  const createMutation = useMutation({
    mutationFn: (input: CreateTaskInput) => createTask(workspaceId, input),
    onSuccess: invalidateWorkspaceData,
  });

  const updateMutation = useMutation({
    mutationFn: ({ taskId, input }: { taskId: string; input: Partial<CreateTaskInput> }) =>
      updateTask(workspaceId, taskId, input),
    onSuccess: invalidateWorkspaceData,
  });

  const deleteMutation = useMutation({
    mutationFn: (taskId: string) => deleteTask(workspaceId, taskId),
    onSuccess: invalidateWorkspaceData,
  });

  const workspaces = React.useMemo(() => workspacesQuery.data ?? [], [workspacesQuery.data]);
  const activeWorkspace = workspaces.find((w) => w.id === workspaceId) ?? workspaces[0];
  const projects = React.useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);
  const members = React.useMemo(() => membersQuery.data ?? [], [membersQuery.data]);
  const tasks = React.useMemo(() => tasksQuery.data ?? [], [tasksQuery.data]);

  const memberByUserId = React.useMemo(() => {
    const map = new Map(members.map((m) => [m.user.id, m.user]));
    return map;
  }, [members]);

  const projectById = React.useMemo(() => {
    return new Map(projects.map((p) => [p.id, p]));
  }, [projects]);

  const stats = React.useMemo(() => {
    const total = tasks.length;
    const inProgress = tasks.filter((t) => t.status === "IN_PROGRESS").length;
    const inReview = tasks.filter((t) => t.status === "IN_REVIEW").length;
    const done = tasks.filter((t) => t.status === "DONE").length;
    const urgent = tasks.filter((t) => t.priority === "URGENT" && t.status !== "DONE").length;
    return { total, inProgress, inReview, done, urgent };
  }, [tasks]);

  const openCreateDialog = () => {
    setEditingTask(null);
    setDialogOpen(true);
  };

  const openEditDialog = (task: Task) => {
    setEditingTask(task);
    setDialogOpen(true);
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setProjectFilter("ALL");
  };

  const handleWorkspaceChange = (nextId: string) => {
    setWorkspaceId(nextId);
    setProjectFilter("ALL");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setSearch("");
    setMobileNavOpen(false);
  };

  const navItems: { id: ActiveView; label: string; icon: React.ReactNode }[] = [
    { id: "board", label: "Board", icon: <Columns3 className="h-4 w-4" aria-hidden="true" /> },
    { id: "list", label: "List", icon: <List className="h-4 w-4" aria-hidden="true" /> },
    { id: "team", label: "Team", icon: <Users className="h-4 w-4" aria-hidden="true" /> },
    {
      id: "design-system",
      label: "Design System",
      icon: <Palette className="h-4 w-4" aria-hidden="true" />,
    },
  ];

  const renderSidebarContent = (isMobile: boolean) => (
    <div className="flex h-full flex-col gap-5 p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-[var(--radius-md)] bg-[rgb(var(--primary))] text-[rgb(var(--primary-foreground))] shadow-sm">
            <Layers className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold tracking-tight text-[rgb(var(--text-primary))]">
              TaskFlow
            </p>
            <p className="text-[11px] text-[rgb(var(--text-muted))]">Multi-tenant workspace</p>
          </div>
        </div>
        {isMobile ? (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileNavOpen(false)}
            aria-label="Close navigation menu"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </Button>
        ) : null}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor={isMobile ? "workspace-switcher-mobile" : "workspace-switcher"}
          className="px-1 text-[11px] font-semibold uppercase tracking-wider text-[rgb(var(--text-muted))]"
        >
          Workspace
        </label>
        <NativeSelect
          id={isMobile ? "workspace-switcher-mobile" : "workspace-switcher"}
          value={workspaceId}
          onChange={(e) => handleWorkspaceChange(e.target.value)}
        >
          {workspaces.map((ws) => (
            <option key={ws.id} value={ws.id}>
              {ws.name} ({ws.plan})
            </option>
          ))}
        </NativeSelect>
        {activeWorkspace ? (
          <div className="flex items-center justify-between px-1 pt-0.5 text-xs text-[rgb(var(--text-muted))]">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: activeWorkspace.accentColor }}
                aria-hidden="true"
              />
              {activeWorkspace.slug}
            </span>
            <Badge size="sm" tone="neutral">
              {activeWorkspace.role}
            </Badge>
          </div>
        ) : null}
      </div>

      <nav
        aria-label={isMobile ? "Mobile workspace views" : "Workspace views"}
        className="flex flex-col gap-1"
      >
        <p className="mb-1 px-2 text-[11px] font-semibold uppercase tracking-wider text-[rgb(var(--text-muted))]">
          Views
        </p>
        {navItems.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setView(item.id);
                setMobileNavOpen(false);
              }}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-[var(--radius-md)] px-2.5 py-2 text-sm font-medium transition-colors cursor-pointer",
                active
                  ? "bg-[rgb(var(--primary)/0.1)] text-[rgb(var(--primary))]"
                  : "text-[rgb(var(--text-secondary))] hover:bg-[rgb(var(--surface-muted))] hover:text-[rgb(var(--text-primary))]",
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="flex flex-col gap-1">
        <div className="mb-1 flex items-center justify-between px-2">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[rgb(var(--text-muted))]">
            Projects
          </p>
          {projectFilter !== "ALL" ? (
            <button
              type="button"
              onClick={() => setProjectFilter("ALL")}
              className="text-[11px] text-[rgb(var(--primary))] hover:underline cursor-pointer"
            >
              All
            </button>
          ) : null}
        </div>
        {projects.map((project) => {
          const active = projectFilter === project.id;
          return (
            <button
              key={project.id}
              type="button"
              onClick={() => {
                setProjectFilter(active ? "ALL" : project.id);
                if (view === "team" || view === "design-system") setView("board");
                setMobileNavOpen(false);
              }}
              className={cn(
                "flex items-center justify-between rounded-[var(--radius-md)] px-2.5 py-1.5 text-sm transition-colors cursor-pointer",
                active
                  ? "bg-[rgb(var(--surface-muted))] font-medium text-[rgb(var(--text-primary))]"
                  : "text-[rgb(var(--text-secondary))] hover:bg-[rgb(var(--surface-muted))] hover:text-[rgb(var(--text-primary))]",
              )}
            >
              <span className="flex min-w-0 items-center gap-2">
                <span
                  className="h-2.5 w-2.5 shrink-0 rounded-sm"
                  style={{ backgroundColor: project.color }}
                  aria-hidden="true"
                />
                <span className="truncate">{project.name}</span>
              </span>
              <span className="ml-2 font-mono text-xs text-[rgb(var(--text-muted))]">
                {project.taskCount}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-auto rounded-[var(--radius-md)] border border-[rgb(var(--border))] bg-[rgb(var(--surface-muted)/0.6)] p-3 text-xs text-[rgb(var(--text-secondary))]">
        <p className="font-semibold text-[rgb(var(--text-primary))]">Stage 1 Preview</p>
        <p className="mt-1 leading-relaxed">
          Running on Next.js API routes & MSW mocks. Ready for Stage 2 NestJS backend integration.
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-[rgb(var(--bg))]">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-[rgb(var(--border))] bg-[rgb(var(--surface))] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{renderSidebarContent(false)}</div>
      </aside>

      {/* Mobile sidebar drawer */}
      {mobileNavOpen ? (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setMobileNavOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 h-full w-72 border-r border-[rgb(var(--border))] bg-[rgb(var(--surface))] shadow-xl">
            {renderSidebarContent(true)}
          </aside>
        </div>
      ) : null}

      {/* Main area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-3 border-b border-[rgb(var(--border))] bg-[rgb(var(--surface)/0.9)] px-4 py-3 backdrop-blur sm:px-6">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" aria-hidden="true" />
            </Button>
            <div>
              <h1 className="text-lg font-semibold tracking-tight text-[rgb(var(--text-primary))]">
                {activeWorkspace?.name ?? "Workspace"}
              </h1>
              <p className="text-xs text-[rgb(var(--text-secondary))]">
                {view === "board" && "Kanban board view"}
                {view === "list" && "Structured task list"}
                {view === "team" && "Workspace members and RBAC roles"}
                {view === "design-system" && "Live @taskflow/ui component tokens & primitives"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button onClick={openCreateDialog}>
              <Plus className="h-4 w-4" aria-hidden="true" />
              New task
            </Button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-5 p-4 sm:p-6">
          {(view === "board" || view === "list") && (
            <>
              {/* Summary metrics */}
              <section
                aria-label="Task summary metrics"
                className="grid grid-cols-2 gap-3 sm:grid-cols-5"
              >
                <StatCard label="Total tasks" value={stats.total} />
                <StatCard label="In progress" value={stats.inProgress} tone="warning" />
                <StatCard label="In review" value={stats.inReview} tone="purple" />
                <StatCard label="Completed" value={stats.done} tone="success" />
                <StatCard label="Urgent open" value={stats.urgent} tone="danger" />
              </section>

              {/* Filter toolbar */}
              <section
                aria-label="Task filters"
                className="flex flex-col gap-3 rounded-[var(--radius-lg)] border border-[rgb(var(--border))] bg-[rgb(var(--surface))] p-3 sm:flex-row sm:items-center"
              >
                <div className="relative flex-1">
                  <Search
                    className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[rgb(var(--text-muted))]"
                    aria-hidden="true"
                  />
                  <Input
                    aria-label="Search tasks"
                    placeholder="Search by title, code, or label..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="pl-9"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <NativeSelect
                    aria-label="Filter by project"
                    className="w-auto min-w-[140px]"
                    value={projectFilter}
                    onChange={(e) => setProjectFilter(e.target.value)}
                  >
                    <option value="ALL">All projects</option>
                    {projects.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.key} — {p.name}
                      </option>
                    ))}
                  </NativeSelect>
                  <NativeSelect
                    aria-label="Filter by status"
                    className="w-auto min-w-[130px]"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value as TaskStatus | "ALL")}
                  >
                    <option value="ALL">All statuses</option>
                    {TASK_STATUS_VALUES.map((s) => (
                      <option key={s} value={s}>
                        {TASK_STATUS_META[s].label}
                      </option>
                    ))}
                  </NativeSelect>
                  <NativeSelect
                    aria-label="Filter by priority"
                    className="w-auto min-w-[130px]"
                    value={priorityFilter}
                    onChange={(e) => setPriorityFilter(e.target.value as TaskPriority | "ALL")}
                  >
                    <option value="ALL">All priorities</option>
                    {TASK_PRIORITY_VALUES.map((p) => (
                      <option key={p} value={p}>
                        {TASK_PRIORITY_META[p].label}
                      </option>
                    ))}
                  </NativeSelect>
                  {hasActiveFilters ? (
                    <Button variant="ghost" size="sm" onClick={clearFilters}>
                      Clear
                    </Button>
                  ) : null}
                </div>
              </section>

              {tasksQuery.isLoading ? (
                <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-5">
                  {TASK_STATUS_VALUES.map((status) => (
                    <Skeleton key={status} className="h-64 w-full" />
                  ))}
                </div>
              ) : tasksQuery.isError ? (
                <EmptyState
                  title="Could not load tasks"
                  description="There was a problem loading tasks for this workspace. Please try again."
                  action={
                    <Button variant="outline" onClick={() => void tasksQuery.refetch()}>
                      Retry
                    </Button>
                  }
                />
              ) : view === "board" ? (
                <section
                  aria-label="Kanban board"
                  className="grid gap-4 overflow-x-auto pb-2 md:grid-cols-2 xl:grid-cols-5"
                >
                  {TASK_STATUS_VALUES.map((status) => {
                    const columnTasks = tasks.filter((t) => t.status === status);
                    const meta = TASK_STATUS_META[status];
                    return (
                      <div
                        key={status}
                        className="flex min-w-[240px] flex-col gap-3 rounded-[var(--radius-lg)] border border-[rgb(var(--border))] bg-[rgb(var(--surface-muted)/0.45)] p-3"
                      >
                        <div className="flex items-center justify-between px-1">
                          <div className="flex items-center gap-2">
                            <Badge tone={meta.tone} size="sm">
                              {meta.label}
                            </Badge>
                            <span className="font-mono text-xs text-[rgb(var(--text-muted))]">
                              {columnTasks.length}
                            </span>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2.5">
                          {columnTasks.length === 0 ? (
                            <p className="rounded-[var(--radius-md)] border border-dashed border-[rgb(var(--border))] px-3 py-6 text-center text-xs text-[rgb(var(--text-muted))]">
                              No tasks
                            </p>
                          ) : (
                            columnTasks.map((task) => {
                              const assignee = task.assigneeId
                                ? memberByUserId.get(task.assigneeId)
                                : undefined;
                              const project = projectById.get(task.projectId);
                              const priorityMeta = TASK_PRIORITY_META[task.priority];
                              return (
                                <Card
                                  key={task.id}
                                  className="group transition-shadow hover:shadow-md"
                                >
                                  <CardContent className="flex flex-col gap-2.5 p-3.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-[rgb(var(--text-muted))]">
                                        <span
                                          className="h-2 w-2 rounded-full"
                                          style={{
                                            backgroundColor: project?.color ?? "#64748b",
                                          }}
                                          aria-hidden="true"
                                        />
                                        {task.code}
                                      </span>
                                      <Badge tone={priorityMeta.tone} size="sm">
                                        {priorityMeta.label}
                                      </Badge>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => openEditDialog(task)}
                                      className="text-left text-sm font-medium leading-snug text-[rgb(var(--text-primary))] hover:text-[rgb(var(--primary))] cursor-pointer"
                                    >
                                      {task.title}
                                    </button>

                                    {task.labels.length > 0 ? (
                                      <div className="flex flex-wrap gap-1">
                                        {task.labels.map((label) => (
                                          <span
                                            key={label}
                                            className="rounded bg-[rgb(var(--surface-muted))] px-1.5 py-0.5 font-mono text-[10px] text-[rgb(var(--text-secondary))]"
                                          >
                                            {label}
                                          </span>
                                        ))}
                                      </div>
                                    ) : null}

                                    <div className="flex items-center justify-between gap-2 border-t border-[rgb(var(--border))] pt-2.5">
                                      <div className="flex items-center gap-2">
                                        {assignee ? (
                                          <Avatar name={assignee.name} size="sm" />
                                        ) : (
                                          <span className="text-[11px] text-[rgb(var(--text-muted))]">
                                            Unassigned
                                          </span>
                                        )}
                                        {task.dueDate ? (
                                          <span className="inline-flex items-center gap-1 text-[11px] text-[rgb(var(--text-muted))]">
                                            <Calendar className="h-3 w-3" aria-hidden="true" />
                                            {task.dueDate.slice(5)}
                                          </span>
                                        ) : null}
                                      </div>

                                      <NativeSelect
                                        aria-label={`Change status for ${task.code}`}
                                        className="h-7 w-auto max-w-[110px] px-1.5 text-[11px]"
                                        value={task.status}
                                        onChange={(e) =>
                                          updateMutation.mutate({
                                            taskId: task.id,
                                            input: { status: e.target.value as TaskStatus },
                                          })
                                        }
                                      >
                                        {TASK_STATUS_VALUES.map((s) => (
                                          <option key={s} value={s}>
                                            {TASK_STATUS_META[s].label}
                                          </option>
                                        ))}
                                      </NativeSelect>
                                    </div>
                                  </CardContent>
                                </Card>
                              );
                            })
                          )}
                        </div>
                      </div>
                    );
                  })}
                </section>
              ) : tasks.length === 0 ? (
                <EmptyState
                  icon={<CheckCircle2 className="h-5 w-5" aria-hidden="true" />}
                  title="No matching tasks"
                  description="Adjust your filters or create a new task to get started."
                  action={
                    hasActiveFilters ? (
                      <Button variant="outline" onClick={clearFilters}>
                        Clear filters
                      </Button>
                    ) : (
                      <Button onClick={openCreateDialog}>Create task</Button>
                    )
                  }
                />
              ) : (
                <Card className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                      <thead className="border-b border-[rgb(var(--border))] bg-[rgb(var(--surface-muted)/0.6)] text-xs font-medium text-[rgb(var(--text-secondary))]">
                        <tr>
                          <th className="px-4 py-3">Code</th>
                          <th className="px-4 py-3">Title</th>
                          <th className="px-4 py-3">Status</th>
                          <th className="px-4 py-3">Priority</th>
                          <th className="px-4 py-3">Assignee</th>
                          <th className="px-4 py-3">Due date</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[rgb(var(--border))]">
                        {tasks.map((task) => {
                          const assignee = task.assigneeId
                            ? memberByUserId.get(task.assigneeId)
                            : undefined;
                          const priorityMeta = TASK_PRIORITY_META[task.priority];
                          return (
                            <tr
                              key={task.id}
                              className="transition-colors hover:bg-[rgb(var(--surface-muted)/0.35)]"
                            >
                              <td className="px-4 py-3 font-mono text-xs text-[rgb(var(--text-muted))]">
                                {task.code}
                              </td>
                              <td className="px-4 py-3">
                                <button
                                  type="button"
                                  onClick={() => openEditDialog(task)}
                                  className="font-medium text-[rgb(var(--text-primary))] hover:text-[rgb(var(--primary))] cursor-pointer"
                                >
                                  {task.title}
                                </button>
                              </td>
                              <td className="px-4 py-3">
                                <NativeSelect
                                  aria-label={`Change status for ${task.code}`}
                                  className="h-8 w-auto text-xs"
                                  value={task.status}
                                  onChange={(e) =>
                                    updateMutation.mutate({
                                      taskId: task.id,
                                      input: { status: e.target.value as TaskStatus },
                                    })
                                  }
                                >
                                  {TASK_STATUS_VALUES.map((s) => (
                                    <option key={s} value={s}>
                                      {TASK_STATUS_META[s].label}
                                    </option>
                                  ))}
                                </NativeSelect>
                              </td>
                              <td className="px-4 py-3">
                                <Badge tone={priorityMeta.tone} size="sm">
                                  {priorityMeta.label}
                                </Badge>
                              </td>
                              <td className="px-4 py-3">
                                {assignee ? (
                                  <div className="flex items-center gap-2">
                                    <Avatar name={assignee.name} size="sm" />
                                    <span className="text-xs">{assignee.name}</span>
                                  </div>
                                ) : (
                                  <span className="text-xs text-[rgb(var(--text-muted))]">
                                    Unassigned
                                  </span>
                                )}
                              </td>
                              <td className="px-4 py-3 font-mono text-xs text-[rgb(var(--text-secondary))]">
                                {task.dueDate ?? "—"}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </Card>
              )}
            </>
          )}

          {view === "team" && (
            <Card className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                  <thead className="border-b border-[rgb(var(--border))] bg-[rgb(var(--surface-muted)/0.6)] text-xs font-medium text-[rgb(var(--text-secondary))]">
                    <tr>
                      <th className="px-4 py-3">Member</th>
                      <th className="px-4 py-3">Title</th>
                      <th className="px-4 py-3">Role</th>
                      <th className="px-4 py-3">Joined</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[rgb(var(--border))]">
                    {members.map((member) => (
                      <tr key={member.id}>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar name={member.user.name} size="md" />
                            <div>
                              <p className="font-medium text-[rgb(var(--text-primary))]">
                                {member.user.name}
                              </p>
                              <p className="text-xs text-[rgb(var(--text-muted))]">
                                {member.user.email}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-xs text-[rgb(var(--text-secondary))]">
                          {member.user.title ?? "—"}
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            size="sm"
                            tone={
                              member.role === "OWNER"
                                ? "purple"
                                : member.role === "ADMIN"
                                  ? "info"
                                  : "neutral"
                            }
                          >
                            {member.role}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-mono text-xs text-[rgb(var(--text-secondary))]">
                          {member.joinedAt.slice(0, 10)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {view === "design-system" && <DesignSystemShowcase />}
        </main>
      </div>

      {dialogOpen ? (
        <TaskFormDialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
          projects={projects}
          members={members}
          initialTask={editingTask}
          defaultProjectId={projectFilter !== "ALL" ? projectFilter : undefined}
          isSubmitting={createMutation.isPending || updateMutation.isPending}
          isDeleting={deleteMutation.isPending}
          onSubmit={async (values) => {
            if (editingTask) {
              await updateMutation.mutateAsync({ taskId: editingTask.id, input: values });
            } else {
              await createMutation.mutateAsync(values);
            }
          }}
          onDelete={async (taskId) => {
            await deleteMutation.mutateAsync(taskId);
          }}
        />
      ) : null}
    </div>
  );
}

function StatCard({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: number;
  tone?: "neutral" | "warning" | "purple" | "success" | "danger";
}) {
  const accent = {
    neutral: "text-[rgb(var(--text-primary))]",
    warning: "text-[rgb(var(--warning))]",
    purple: "text-[rgb(var(--purple))]",
    success: "text-[rgb(var(--success))]",
    danger: "text-[rgb(var(--danger))]",
  }[tone];

  return (
    <Card className="p-3.5">
      <p className="text-xs font-medium text-[rgb(var(--text-muted))]">{label}</p>
      <p className={cn("mt-1 font-mono text-2xl font-semibold tracking-tight", accent)}>{value}</p>
    </Card>
  );
}
