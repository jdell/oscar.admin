import { PageHeader } from "@/components/layout/page-header";
import { api, ApiError } from "@/lib/api";
import type { AuditLogEntry } from "@/lib/types";
import { AuditLogTable } from "./audit-log-table";

async function loadAudit(searchParams: {
  action?: string;
  entityType?: string;
  page?: string;
}): Promise<{ entries: AuditLogEntry[]; total: number }> {
  try {
    const result = await api.get<
      | AuditLogEntry[]
      | { items: AuditLogEntry[]; totalCount?: number }
    >("/compliance/audit", {
      searchParams: {
        action: searchParams.action,
        entityType: searchParams.entityType,
        page: searchParams.page,
        pageSize: 50,
      },
    });
    if (Array.isArray(result)) {
      return { entries: result, total: result.length };
    }
    return {
      entries: result.items ?? [],
      total: result.totalCount ?? (result.items?.length ?? 0),
    };
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("audit fetch failed", error.status, error.body);
    }
    return { entries: [], total: 0 };
  }
}

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ action?: string; entityType?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const { entries, total } = await loadAudit(sp);

  return (
    <div>
      <PageHeader
        title="Audit logs"
        description={`${total.toLocaleString()} entries`}
      />
      <AuditLogTable entries={entries} initialFilters={sp} />
    </div>
  );
}
