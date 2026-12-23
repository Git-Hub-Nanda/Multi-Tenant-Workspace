import { NextResponse } from "next/server";
import { createTaskInStore, listTasks } from "@/mocks/store";

export async function GET(request: Request, context: { params: Promise<{ workspaceId: string }> }) {
  const { workspaceId } = await context.params;
  const { searchParams } = new URL(request.url);
  return NextResponse.json(
    listTasks(workspaceId, {
      search: searchParams.get("search"),
      status: searchParams.get("status"),
      priority: searchParams.get("priority"),
      projectId: searchParams.get("projectId"),
    }),
  );
}

export async function POST(
  request: Request,
  context: { params: Promise<{ workspaceId: string }> },
) {
  const { workspaceId } = await context.params;
  const body = await request.json();
  const result = createTaskInStore(workspaceId, body);
  if (!result.ok) {
    return NextResponse.json(result.error, { status: result.status });
  }
  return NextResponse.json(result.data, { status: 201 });
}
