import Link from "next/link";
import { Building2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { api, ApiError } from "@/lib/api";
import { getActiveOrgId } from "@/lib/org-context";
import type { Agency } from "@/lib/types";
import { AgenciesTable } from "./agencies-table";

async function loadAgencies(): Promise<Agency[]> {
  try {
    const result = await api.get<Agency[] | { items: Agency[] }>("/agencies");
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("agencies fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function AgenciesPage() {
  const orgId = await getActiveOrgId();

  if (!orgId) {
    return (
      <div>
        <PageHeader
          title="Agencies"
          description="Org-scoped data — pick an organization first."
        />
        <Card>
          <CardContent className="py-12 text-center space-y-3">
            <Building2 className="h-10 w-10 mx-auto text-indigo-600 opacity-60" />
            <p className="text-sm text-muted-foreground">
              Select an organization from the top bar to view its agencies.
            </p>
            <p className="text-xs text-muted-foreground">
              <Link
                href="/organizations"
                className="text-indigo-600 hover:underline"
              >
                Browse organizations →
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const agencies = await loadAgencies();

  return (
    <div>
      <PageHeader
        title="Agencies"
        description={`Agencies for the selected organization (org #${orgId.slice(0, 8)})`}
      />
      <AgenciesTable data={agencies} />
    </div>
  );
}
