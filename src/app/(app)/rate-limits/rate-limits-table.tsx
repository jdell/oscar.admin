"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { formatDateTime, formatNumber } from "@/lib/utils";
import type { RateLimitOverride } from "@/lib/types";

export function RateLimitsTable({ data }: { data: RateLimitOverride[] }) {
  const router = useRouter();

  async function remove(row: RateLimitOverride) {
    if (
      !confirm(
        `Remove rate-limit override for ${row.organizationName} on ${row.endpoint}?`,
      )
    )
      return;
    const res = await fetch(
      `/api/rate-limits/${row.organizationId}/${encodeURIComponent(row.endpoint)}`,
      { method: "DELETE" },
    );
    if (!res.ok) {
      toast.error("Remove failed");
      return;
    }
    toast.success("Removed");
    router.refresh();
  }

  const columns = useMemo<ColumnDef<RateLimitOverride>[]>(
    () => [
      {
        accessorKey: "organizationName",
        header: "Organization",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.organizationName}</span>
        ),
      },
      {
        accessorKey: "endpoint",
        header: "Endpoint",
        cell: ({ row }) => <code className="text-xs">{row.original.endpoint}</code>,
      },
      {
        accessorKey: "requestsPerMinute",
        header: "Req/min",
        cell: ({ row }) => formatNumber(row.original.requestsPerMinute),
      },
      {
        accessorKey: "burst",
        header: "Burst",
        cell: ({ row }) => formatNumber(row.original.burst),
      },
      {
        accessorKey: "updatedAt",
        header: "Updated",
        cell: ({ row }) => formatDateTime(row.original.updatedAt),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => remove(row.original)}
          >
            Remove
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
      searchKey="organizationName"
      searchPlaceholder="Search by org…"
      emptyMessage="No overrides."
    />
  );
}
