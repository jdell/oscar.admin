"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { Minus, Plus, Trash2 } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { formatNumber, formatRelative } from "@/lib/utils";
import type { AgencyCounter } from "@/lib/types";

export function CountersTable({ data }: { data: AgencyCounter[] }) {
  const router = useRouter();

  async function adjust(c: AgencyCounter, delta: number) {
    const res = await fetch(`/api/counters/${c.id}/adjust`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ delta }),
    });
    if (!res.ok) {
      toast.error("Adjust failed");
      return;
    }
    router.refresh();
  }

  async function remove(c: AgencyCounter) {
    if (!confirm(`Delete counter "${c.name}"?`)) return;
    const res = await fetch(`/api/counters/${c.id}`, { method: "DELETE" });
    if (!res.ok) {
      toast.error("Delete failed");
      return;
    }
    toast.success("Counter removed");
    router.refresh();
  }

  const columns = useMemo<ColumnDef<AgencyCounter>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-medium">{row.original.name}</span>
            {row.original.description && (
              <span className="text-xs text-muted-foreground">
                {row.original.description}
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "agencyName",
        header: "Agency",
        cell: ({ row }) => row.original.agencyName,
      },
      {
        accessorKey: "value",
        header: "Value",
        cell: ({ row }) => (
          <div className="flex items-center gap-2">
            <span className="font-mono text-lg">
              {formatNumber(row.original.value)}
            </span>
            {row.original.unit && (
              <span className="text-xs text-muted-foreground">
                {row.original.unit}
              </span>
            )}
          </div>
        ),
      },
      {
        accessorKey: "updatedAt",
        header: "Updated",
        cell: ({ row }) => formatRelative(row.original.updatedAt),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="outline"
              onClick={() => adjust(row.original, -1)}
              aria-label="Decrement"
            >
              <Minus size={14} />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => adjust(row.original, 1)}
              aria-label="Increment"
            >
              <Plus size={14} />
            </Button>
            <Button
              size="sm"
              variant="ghost"
              onClick={() => remove(row.original)}
              aria-label="Delete"
            >
              <Trash2 size={14} />
            </Button>
          </div>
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
      searchKey="name"
      searchPlaceholder="Search by name…"
      emptyMessage="No counters."
    />
  );
}
