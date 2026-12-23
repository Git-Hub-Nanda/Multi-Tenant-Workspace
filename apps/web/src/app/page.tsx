import { WorkspaceApp } from "@/components/workspace-app";
import { listMembers, listProjects, listTasks, listWorkspaces } from "@/mocks/store";

export default function HomePage() {
  const workspaces = listWorkspaces();
  const initialWorkspaceId = workspaces[0]?.id ?? "ws-acme";
  const projects = listProjects(initialWorkspaceId);
  const members = listMembers(initialWorkspaceId);
  const tasks = listTasks(initialWorkspaceId);

  return (
    <WorkspaceApp
      initialWorkspaces={workspaces}
      initialProjects={projects}
      initialMembers={members}
      initialTasks={tasks}
    />
  );
}
