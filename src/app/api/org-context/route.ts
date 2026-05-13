import { NextResponse } from "next/server";
import { z } from "zod";
import { setActiveOrgId, clearActiveOrgId } from "@/lib/org-context";

const schema = z.object({
  organizationId: z.string().min(1),
});

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ message: "Invalid input" }, { status: 400 });
  }
  await setActiveOrgId(parsed.data.organizationId);
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearActiveOrgId();
  return NextResponse.json({ ok: true });
}
