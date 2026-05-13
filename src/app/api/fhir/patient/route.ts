import { NextResponse } from "next/server";
import { api, ApiError } from "@/lib/api";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q");
  if (!q) {
    return NextResponse.json({ message: "q is required" }, { status: 400 });
  }
  try {
    const result = await api.get(`/fhir/Patient/${encodeURIComponent(q)}`);
    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof ApiError) {
      return NextResponse.json(
        { message: "Not found", body: error.body },
        { status: error.status },
      );
    }
    return NextResponse.json({ message: "Lookup failed" }, { status: 500 });
  }
}
