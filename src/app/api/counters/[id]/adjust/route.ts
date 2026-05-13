import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const body = await request.json();
    await api.post(`/counters/${id}/adjust`, body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: "Adjust failed" },
        { status: error.status },
      );
    }
    return NextResponse.json({ message: "Adjust failed" }, { status: 500 });
  }
}
