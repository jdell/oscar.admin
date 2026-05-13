import { PageHeader } from "@/components/layout/page-header";
import { api, ApiError } from "@/lib/api";
import type { UserExpiration } from "@/lib/types";
import { ExpirationsTable } from "./expirations-table";

async function loadExpirations(): Promise<UserExpiration[]> {
  try {
    const result = await api.get<
      UserExpiration[] | { items: UserExpiration[] }
    >("/user-expirations");
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("expirations fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function UserExpirationsPage() {
  const items = await loadExpirations();
  const expiring = items.filter((u) => u.status === "expiring_soon").length;
  const expired = items.filter((u) => u.status === "expired").length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="User expirations"
        description={`${expiring} expiring soon · ${expired} already expired`}
      />
      <ExpirationsTable data={items} />
    </div>
  );
}
