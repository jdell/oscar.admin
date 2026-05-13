import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import type { Organization } from "@/lib/types";
import { OrganizationsTable } from "./organizations-table";

async function loadOrganizations(): Promise<Organization[]> {
  try {
    const result = await api.get<Organization[] | { items: Organization[] }>(
      "/organizations",
    );
    if (Array.isArray(result)) return result;
    return result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("organizations fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function OrganizationsPage() {
  const organizations = await loadOrganizations();

  return (
    <div>
      <PageHeader
        title="Organizations"
        description="All tenants on the Oscar platform."
        action={
          <Button asChild className="bg-indigo-600 hover:bg-indigo-700">
            <Link href="/organizations/new">
              <Plus className="mr-2 h-4 w-4" /> New organization
            </Link>
          </Button>
        }
      />
      <OrganizationsTable data={organizations} />
    </div>
  );
}
