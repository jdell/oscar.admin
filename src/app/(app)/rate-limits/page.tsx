import { PageHeader } from "@/components/layout/page-header";
import { api, ApiError } from "@/lib/api";
import type { RateLimitOverride } from "@/lib/types";
import { RateLimitsTable } from "./rate-limits-table";
import { NewRateLimitDialog } from "./new-rate-limit-dialog";

async function loadOverrides(): Promise<RateLimitOverride[]> {
  try {
    const result = await api.get<
      RateLimitOverride[] | { items: RateLimitOverride[] }
    >("/rate-limits");
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("rate-limits fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function RateLimitsPage() {
  const overrides = await loadOverrides();
  return (
    <div>
      <PageHeader
        title="Rate limits"
        description="Per-organization request quota overrides."
        action={<NewRateLimitDialog />}
      />
      <RateLimitsTable data={overrides} />
    </div>
  );
}
