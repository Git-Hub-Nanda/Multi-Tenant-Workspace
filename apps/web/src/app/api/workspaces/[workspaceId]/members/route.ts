import { NextResponse } from "next/server";
import { listMembers } from "@/mocks/store";

export async function GET(
  _request: Request,
  context: { params: Promise<{ workspaceId: string }> },
) {
  const { workspaceId } = await context.params;
  return NextResponse.json(listMembers(workspaceId));
}
