import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

export async function POST() {
  try {
    await api.post("/cache/flush");
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: "Flush failed" },
        { status: error.status },
      );
    }
    return NextResponse.json({ message: "Flush failed" }, { status: 500 });
  }
}
