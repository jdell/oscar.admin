import { AppShell } from "@/components/layout/app-shell";
import { api, ApiError } from "@/lib/api";
import { requireSuperAdmin } from "@/lib/auth";
import { getActiveOrgId } from "@/lib/org-context";
import type { Organization } from "@/lib/types";

async function loadOrganizations(): Promise<Organization[]> {
  try {
    const result = await api.get<Organization[] | { items: Organization[] }>(
      "/organizations",
    );
    if (Array.isArray(result)) return result;
    return result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("orgs fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function AppGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireSuperAdmin();
  const organizations = await loadOrganizations();
  const activeOrgId = await getActiveOrgId();

  return (
    <AppShell
      session={session}
      organizations={organizations}
      activeOrgId={activeOrgId}
    >
      {children}
    </AppShell>
  );
}
