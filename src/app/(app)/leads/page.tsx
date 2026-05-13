import { PageHeader } from "@/components/layout/page-header";
import { api, ApiError } from "@/lib/api";
import type { LeadRequest } from "@/lib/types";
import { LeadsTable } from "./leads-table";

async function loadLeads(): Promise<LeadRequest[]> {
  try {
    const result = await api.get<LeadRequest[] | { items: LeadRequest[] }>(
      "/leads",
    );
    if (Array.isArray(result)) return result;
    return result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("leads fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function LeadsPage() {
  const leads = await loadLeads();
  return (
    <div>
      <PageHeader
        title="Lead requests"
        description="Inbound requests from prospective organizations."
      />
      <LeadsTable data={leads} />
    </div>
  );
}
