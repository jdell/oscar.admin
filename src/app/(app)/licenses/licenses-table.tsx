"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { formatDate, formatNumber } from "@/lib/utils";
import type { License } from "@/lib/types";

export function LicensesTable({ data }: { data: License[] }) {
  const columns = useMemo<ColumnDef<License>[]>(
    () => [
      {
        accessorKey: "purpose",
        header: "Purpose",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.purpose}</span>
        ),
      },
      {
        accessorKey: "organizationId",
        header: "Org",
        cell: ({ row }) => `#${row.original.organizationId}`,
      },
      {
        accessorKey: "allowedActiveAgencies",
        header: "Agencies",
        cell: ({ row }) => formatNumber(row.original.allowedActiveAgencies),
      },
      {
        accessorKey: "allowedActiveUsers",
        header: "Users",
        cell: ({ row }) => formatNumber(row.original.allowedActiveUsers),
      },
      {
        accessorKey: "dueDate",
        header: "Expires",
        cell: ({ row }) => formatDate(row.original.dueDate),
      },
      {
        accessorKey: "isActive",
        header: "Status",
        cell: ({ row }) => (
          <Badge variant={row.original.isActive ? "default" : "secondary"}>
            {row.original.isActive ? "Active" : "Inactive"}
          </Badge>
        ),
      },
      {
        accessorKey: "key",
        header: "Key",
        cell: ({ row }) => (
          <code className="text-xs bg-muted px-1.5 py-0.5 rounded">
            {row.original.key.slice(0, 12)}…
          </code>
        ),
      },
    ],
    [],
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="purpose"
      searchPlaceholder="Search by purpose…"
      emptyMessage="No licenses issued."
    />
  );
}
