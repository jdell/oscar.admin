import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

const ALLOWED = new Set(["pause", "activate"]);

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string; action: string }> },
) {
  const { id, action } = await params;
  if (!ALLOWED.has(action)) {
    return NextResponse.json(
      { message: "Unknown action" },
      { status: 400 },
    );
  }
  try {
    await api.post(`/webhooks/${id}/${action}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: "Action failed" },
        { status: error.status },
      );
    }
    return NextResponse.json({ message: "Action failed" }, { status: 500 });
  }
}
