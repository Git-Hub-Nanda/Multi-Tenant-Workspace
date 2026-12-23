import { NextResponse } from "next/server";
import { listWorkspaces } from "@/mocks/store";

export function GET() {
  return NextResponse.json(listWorkspaces());
}
