import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ userId: string }> },
) {
  const { userId } = await params;
  try {
    const body = await request.json();
    await api.post(`/user-expirations/${userId}/extend`, body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: "Extend failed" },
        { status: error.status },
      );
    }
    return NextResponse.json({ message: "Extend failed" }, { status: 500 });
  }
}
