import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const body = await request.json();
    const created = await api.post(`/leads/${id}/comments`, body);
    return NextResponse.json(created);
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: "Comment failed" },
        { status: error.status },
      );
    }
    return NextResponse.json({ message: "Comment failed" }, { status: 500 });
  }
}
