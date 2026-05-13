import { NextResponse } from "next/server";
import { clearSession } from "@/lib/auth";
import { clearActiveOrgId } from "@/lib/org-context";

export async function POST() {
  await clearSession();
  await clearActiveOrgId();
  return NextResponse.json({ ok: true });
}
