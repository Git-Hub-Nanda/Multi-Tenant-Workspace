import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { WorkspaceApp } from "@/components/workspace-app";
import { listMembers, listProjects, listTasks, listWorkspaces } from "@/mocks/store";

function renderApp() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  const workspaces = listWorkspaces();
  const initialId = workspaces[0]!.id;
  return render(
    <QueryClientProvider client={client}>
      <WorkspaceApp
        initialWorkspaces={workspaces}
        initialProjects={listProjects(initialId)}
        initialMembers={listMembers(initialId)}
        initialTasks={listTasks(initialId)}
      />
    </QueryClientProvider>,
  );
}

describe("WorkspaceApp", () => {
  it("renders initial workspace tasks and switches between board, list, team, and design system", async () => {
    const user = userEvent.setup();
    renderApp();

    expect(screen.getByRole("heading", { name: "Acme Cloud" })).toBeInTheDocument();
    expect(
      screen.getByText("Finalize design token scale and dark mode contrast"),
    ).toBeInTheDocument();

    // Switch to List view
    await user.click(screen.getByRole("button", { name: "List" }));
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByText("WEB-101")).toBeInTheDocument();

    // Switch to Team view
    await user.click(screen.getByRole("button", { name: "Team" }));
    expect(screen.getByText("aarav@taskflow.dev")).toBeInTheDocument();

    // Switch to Design System view
    await user.click(screen.getByRole("button", { name: "Design System" }));
    expect(await screen.findByText("Color Tokens")).toBeInTheDocument();
  });

  it("switches workspaces and loads tenant-scoped tasks", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.selectOptions(screen.getByLabelText("Workspace"), "ws-nova");

    await waitFor(() => {
      expect(screen.getByRole("heading", { name: "Nova Labs" })).toBeInTheDocument();
      expect(screen.getByText("Design tenant usage summary widgets")).toBeInTheDocument();
    });
    expect(
      screen.queryByText("Finalize design token scale and dark mode contrast"),
    ).not.toBeInTheDocument();
  });

  it("filters tasks by search query and clears filters", async () => {
    const user = userEvent.setup();
    renderApp();

    const searchInput = screen.getByLabelText("Search tasks");
    await user.type(searchInput, "BullMQ");

    await waitFor(() => {
      expect(
        screen.getByText("Implement BullMQ due-date reminder queue worker"),
      ).toBeInTheDocument();
      expect(
        screen.queryByText("Finalize design token scale and dark mode contrast"),
      ).not.toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Clear" }));
    await waitFor(() => {
      expect(
        screen.getByText("Finalize design token scale and dark mode contrast"),
      ).toBeInTheDocument();
    });
  });

  it("creates a new task via the drawer form with validation", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "New task" }));
    const submitBtn = await screen.findByRole("button", { name: "Create task" });

    // Submitting empty title shows validation error
    await user.click(submitBtn);
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Title must be at least 2 characters",
    );

    await user.type(screen.getByLabelText("Title"), "Verify Lighthouse CI score");
    await user.click(submitBtn);

    await waitFor(() => {
      expect(screen.getByText("Verify Lighthouse CI score")).toBeInTheDocument();
    });
  });

  it("toggles dark mode theme class", async () => {
    const user = userEvent.setup();
    renderApp();

    const toggle = screen.getByRole("button", { name: "Switch to dark mode" });
    await user.click(toggle);
    expect(document.documentElement.classList.contains("dark")).toBe(true);

    await user.click(screen.getByRole("button", { name: "Switch to light mode" }));
    expect(document.documentElement.classList.contains("dark")).toBe(false);
  });

  it("edits a task, updates inline status, filters by project, and deletes a task", async () => {
    const user = userEvent.setup();
    renderApp();

    // Filter by project via toolbar dropdown
    await user.selectOptions(screen.getByLabelText("Filter by project"), "proj-web");
    await waitFor(() => {
      expect(
        screen.queryByText("Draft PostgreSQL Row-Level Security tenant policy"),
      ).not.toBeInTheDocument();
    });

    // Change inline status on a board card
    await user.selectOptions(screen.getByLabelText("Change status for WEB-102"), "IN_REVIEW");

    // Filter by status & priority
    await user.selectOptions(screen.getByLabelText("Filter by status"), "IN_REVIEW");
    await user.selectOptions(screen.getByLabelText("Filter by priority"), "HIGH");
    await user.click(screen.getByRole("button", { name: "Clear" }));

    // Open edit drawer and save updated title
    await user.click(
      await screen.findByRole("button", {
        name: "Wire MSW request handlers for workspace & task CRUD",
      }),
    );
    const titleInput = await screen.findByLabelText("Title");
    await user.clear(titleInput);
    await user.type(titleInput, "Updated MSW handlers task");
    await user.click(screen.getByRole("button", { name: "Save changes" }));

    await waitFor(() => {
      expect(screen.getByText("Updated MSW handlers task")).toBeInTheDocument();
    });

    // Delete the edited task
    await user.click(screen.getByRole("button", { name: "Updated MSW handlers task" }));
    await user.click(await screen.findByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(screen.queryByText("Updated MSW handlers task")).not.toBeInTheDocument();
    });
  });

  it("supports inline status change in list view and handles mobile menu toggle", async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole("button", { name: "Open navigation menu" }));
    await user.click(screen.getByRole("button", { name: "Close navigation menu" }));

    await user.click(screen.getByRole("button", { name: "List" }));
    await user.selectOptions(screen.getByLabelText("Change status for WEB-101"), "TODO");
  });
});
