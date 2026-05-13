"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { formatDate, formatNumber } from "@/lib/utils";
import type { RetentionPolicy } from "@/lib/types";

export function RetentionTable({ data }: { data: RetentionPolicy[] }) {
  const router = useRouter();

  async function toggleAutoPurge(p: RetentionPolicy, enabled: boolean) {
    const res = await fetch(`/api/compliance/retention/${p.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...p, autoPurgeEnabled: enabled }),
    });
    if (!res.ok) {
      toast.error("Failed to update");
      return;
    }
    toast.success("Updated");
    router.refresh();
  }

  async function purgeNow(p: RetentionPolicy) {
    if (!confirm(`Run purge for ${p.entityType}?`)) return;
    const res = await fetch(`/api/compliance/retention/${p.id}/purge`, {
      method: "POST",
    });
    if (!res.ok) {
      toast.error("Purge failed");
      return;
    }
    toast.success("Purge triggered");
    router.refresh();
  }

  const columns = useMemo<ColumnDef<RetentionPolicy>[]>(
    () => [
      {
        accessorKey: "entityType",
        header: "Entity",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.entityType}</span>
        ),
      },
      {
        accessorKey: "retentionPeriod",
        header: "Retention",
        cell: ({ row }) =>
          `${row.original.retentionPeriod} ${row.original.retentionUnit}`,
      },
      {
        accessorKey: "autoPurgeEnabled",
        header: "Auto-purge",
        cell: ({ row }) => (
          <Switch
            checked={row.original.autoPurgeEnabled}
            onCheckedChange={(v) => toggleAutoPurge(row.original, v)}
          />
        ),
      },
      {
        accessorKey: "lastPurgeDate",
        header: "Last purge",
        cell: ({ row }) => formatDate(row.original.lastPurgeDate),
      },
      {
        accessorKey: "recordsPurged",
        header: "Records purged",
        cell: ({ row }) => (
          <Badge variant="secondary">
            {formatNumber(row.original.recordsPurged)}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => purgeNow(row.original)}
          >
            Purge now
          </Button>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="entityType"
      searchPlaceholder="Search by entity…"
      emptyMessage="No retention policies."
    />
  );
}
