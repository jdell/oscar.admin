import { cookies } from "next/headers";
import { ORG_COOKIE } from "./api";

const ORG_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

export async function getActiveOrgId(): Promise<string | null> {
  const store = await cookies();
  return store.get(ORG_COOKIE)?.value ?? null;
}

export async function setActiveOrgId(orgId: string): Promise<void> {
  const store = await cookies();
  store.set(ORG_COOKIE, orgId, {
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ORG_MAX_AGE_SECONDS,
  });
}

export async function clearActiveOrgId(): Promise<void> {
  const store = await cookies();
  store.delete(ORG_COOKIE);
}
