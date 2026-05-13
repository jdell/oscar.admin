import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ orgId: string; endpoint: string }> },
) {
  const { orgId, endpoint } = await params;
  try {
    await api.delete(`/rate-limits/${orgId}/${encodeURIComponent(endpoint)}`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: "Delete failed" },
        { status: error.status },
      );
    }
    return NextResponse.json({ message: "Delete failed" }, { status: 500 });
  }
}
