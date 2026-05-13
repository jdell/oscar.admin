import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    await api.post(`/api-keys/${id}/revoke`);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: "Revoke failed" },
        { status: error.status },
      );
    }
    return NextResponse.json({ message: "Revoke failed" }, { status: 500 });
  }
}
