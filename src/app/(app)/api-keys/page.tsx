import { PageHeader } from "@/components/layout/page-header";
import { api, ApiError } from "@/lib/api";
import type { ApiKey } from "@/lib/types";
import { ApiKeysTable } from "./api-keys-table";
import { NewApiKeyDialog } from "./new-api-key-dialog";

async function loadKeys(): Promise<ApiKey[]> {
  try {
    const result = await api.get<ApiKey[] | { items: ApiKey[] }>("/api-keys");
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("api-keys fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function ApiKeysPage() {
  const keys = await loadKeys();
  return (
    <div>
      <PageHeader
        title="API keys"
        description="Manage platform API keys. Secrets are shown once at creation."
        action={<NewApiKeyDialog />}
      />
      <ApiKeysTable data={keys} />
    </div>
  );
}
