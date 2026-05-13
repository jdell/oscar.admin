"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/utils";
import type { UserExpiration } from "@/lib/types";

const STATUS_VARIANT: Record<
  UserExpiration["status"],
  "default" | "secondary" | "destructive" | "outline"
> = {
  active: "default",
  expiring_soon: "outline",
  expired: "destructive",
};

export function ExpirationsTable({ data }: { data: UserExpiration[] }) {
  const router = useRouter();
  const [status, setStatus] = useState<UserExpiration["status"] | "all">("all");

  const filtered = useMemo(
    () => (status === "all" ? data : data.filter((u) => u.status === status)),
    [data, status],
  );

  async function extend(u: UserExpiration, days: number) {
    const res = await fetch(`/api/user-expirations/${u.userId}/extend`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ days }),
    });
    if (!res.ok) {
      toast.error("Extend failed");
      return;
    }
    toast.success(`Extended by ${days} days`);
    router.refresh();
  }

  const columns = useMemo<ColumnDef<UserExpiration>[]>(
    () => [
      {
        accessorKey: "userEmail",
        header: "User",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.userEmail}</span>
        ),
      },
      {
        accessorKey: "organizationName",
        header: "Organization",
      },
      {
        accessorKey: "expiresAt",
        header: "Expires",
        cell: ({ row }) => formatDate(row.original.expiresAt),
      },
      {
        accessorKey: "daysUntilExpiration",
        header: "Days left",
        cell: ({ row }) => {
          const d = row.original.daysUntilExpiration;
          return (
            <span
              className={
                d <= 0
                  ? "text-red-600 font-medium"
                  : d <= 7
                    ? "text-amber-600 font-medium"
                    : ""
              }
            >
              {d}
            </span>
          );
        },
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge
            variant={STATUS_VARIANT[row.original.status]}
            className="capitalize"
          >
            {row.original.status.replace("_", " ")}
          </Badge>
        ),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex gap-1">
            <Button
              size="sm"
              variant="outline"
              onClick={() => extend(row.original, 30)}
            >
              +30d
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => extend(row.original, 90)}
            >
              +90d
            </Button>
          </div>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-3">
        <div className="space-y-1">
          <Label className="text-xs">Status</Label>
          <Select
            value={status}
            onValueChange={(v) =>
              setStatus(v as UserExpiration["status"] | "all")
            }
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="expiring_soon">Expiring soon</SelectItem>
              <SelectItem value="expired">Expired</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={filtered}
        searchKey="userEmail"
        searchPlaceholder="Search by email…"
        emptyMessage="No expirations match."
      />
    </div>
  );
}
