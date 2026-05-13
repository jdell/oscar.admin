"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, formatRelative } from "@/lib/utils";
import type { ApiKey, ApiKeyStatus } from "@/lib/types";

const STATUS_VARIANT: Record<ApiKeyStatus, "default" | "secondary" | "destructive"> = {
  active: "default",
  revoked: "destructive",
  expired: "secondary",
};

export function ApiKeysTable({ data }: { data: ApiKey[] }) {
  const router = useRouter();

  async function revoke(key: ApiKey) {
    if (!confirm(`Revoke "${key.name}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/api-keys/${key.id}/revoke`, {
      method: "POST",
    });
    if (!res.ok) {
      toast.error("Revoke failed");
      return;
    }
    toast.success("Key revoked");
    router.refresh();
  }

  const columns = useMemo<ColumnDef<ApiKey>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-medium">{row.original.name}</span>
            <code className="text-xs text-muted-foreground">
              {row.original.prefix}…
            </code>
          </div>
        ),
      },
      {
        accessorKey: "scopes",
        header: "Scopes",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.scopes.slice(0, 3).map((s) => (
              <Badge key={s} variant="outline" className="text-xs">
                {s}
              </Badge>
            ))}
            {row.original.scopes.length > 3 && (
              <span className="text-xs text-muted-foreground">
                +{row.original.scopes.length - 3}
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "createdBy",
        header: "Created by",
      },
      {
        accessorKey: "createdAt",
        header: "Created",
        cell: ({ row }) => formatDate(row.original.createdAt),
      },
      {
        accessorKey: "lastUsedAt",
        header: "Last used",
        cell: ({ row }) => formatRelative(row.original.lastUsedAt),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge
            variant={STATUS_VARIANT[row.original.status]}
            className="capitalize"
          >
            {row.original.status}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) =>
          row.original.status === "active" ? (
            <Button
              size="sm"
              variant="outline"
              onClick={() => revoke(row.original)}
            >
              Revoke
            </Button>
          ) : null,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <DataTable
      columns={columns}
      data={data}
      searchKey="name"
      searchPlaceholder="Search by name…"
      emptyMessage="No API keys."
    />
  );
}
