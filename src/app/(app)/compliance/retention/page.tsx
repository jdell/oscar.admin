import { PageHeader } from "@/components/layout/page-header";
import { api, ApiError } from "@/lib/api";
import type { RetentionPolicy } from "@/lib/types";
import { RetentionTable } from "./retention-table";
import { NewRetentionDialog } from "./new-retention-dialog";

async function loadPolicies(): Promise<RetentionPolicy[]> {
  try {
    const result = await api.get<
      RetentionPolicy[] | { items: RetentionPolicy[] }
    >("/compliance/retention");
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("retention fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function RetentionPage() {
  const policies = await loadPolicies();
  return (
    <div>
      <PageHeader
        title="Retention policies"
        description="Configure how long each entity type is retained."
        action={<NewRetentionDialog />}
      />
      <RetentionTable data={policies} />
    </div>
  );
}
