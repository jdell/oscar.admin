import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    await api.post("/cache/invalidate", body);
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: "Invalidate failed" },
        { status: error.status },
      );
    }
    return NextResponse.json(
      { message: "Invalidate failed" },
      { status: 500 },
    );
  }
}
