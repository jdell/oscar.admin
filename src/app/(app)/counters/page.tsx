import { PageHeader } from "@/components/layout/page-header";
import { api, ApiError } from "@/lib/api";
import type { AgencyCounter } from "@/lib/types";
import { CountersTable } from "./counters-table";
import { NewCounterDialog } from "./new-counter-dialog";

async function loadCounters(): Promise<AgencyCounter[]> {
  try {
    const result = await api.get<AgencyCounter[] | { items: AgencyCounter[] }>(
      "/counters",
    );
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("counters fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function CountersPage() {
  const counters = await loadCounters();
  return (
    <div>
      <PageHeader
        title="Agency counters"
        description="Custom metrics tracked per agency."
        action={<NewCounterDialog />}
      />
      <CountersTable data={counters} />
    </div>
  );
}
