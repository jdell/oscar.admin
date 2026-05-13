import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  try {
    const result = await api.post(`/leads/${id}/convert`);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: "Convert failed", body: error.body },
        { status: error.status },
      );
    }
    return NextResponse.json({ message: "Convert failed" }, { status: 500 });
  }
}
