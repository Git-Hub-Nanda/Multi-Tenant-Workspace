import { NextResponse } from "next/server";
import { deleteTaskInStore, updateTaskInStore } from "@/mocks/store";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ workspaceId: string; taskId: string }> },
) {
  const { workspaceId, taskId } = await context.params;
  const body = await request.json();
  const result = updateTaskInStore(workspaceId, taskId, body);
  if (!result.ok) {
    return NextResponse.json(result.error, { status: result.status });
  }
  return NextResponse.json(result.data);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ workspaceId: string; taskId: string }> },
) {
  const { workspaceId, taskId } = await context.params;
  const result = deleteTaskInStore(workspaceId, taskId);
  if (!result.ok) {
    return NextResponse.json(result.error, { status: result.status });
  }
  return NextResponse.json(result.data);
}
