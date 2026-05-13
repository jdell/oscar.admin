"use client";

import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatDate } from "@/lib/utils";
import type { LeadRequest, LeadStatus } from "@/lib/types";

const STATUS_VARIANT: Record<LeadStatus, "default" | "secondary" | "outline" | "destructive"> = {
  new: "outline",
  contacted: "secondary",
  qualified: "default",
  converted: "default",
  rejected: "destructive",
  archived: "secondary",
};

export function LeadsTable({ data }: { data: LeadRequest[] }) {
  const [status, setStatus] = useState<LeadStatus | "all">("all");
  const filtered = useMemo(
    () => (status === "all" ? data : data.filter((l) => l.status === status)),
    [data, status],
  );

  const columns = useMemo<ColumnDef<LeadRequest>[]>(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <div className="flex flex-col">
            <span className="font-medium">{row.original.name}</span>
            <span className="text-xs text-muted-foreground">
              {row.original.email}
            </span>
          </div>
        ),
      },
      {
        accessorKey: "programInterest",
        header: "Interest",
        cell: ({ row }) => row.original.programInterest ?? "—",
      },
      {
        accessorKey: "contactInfo",
        header: "Phone",
        cell: ({ row }) => row.original.contactInfo,
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge
            variant={STATUS_VARIANT[row.original.status] ?? "secondary"}
            className="capitalize"
          >
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: "convertedOrgName",
        header: "Converted to",
        cell: ({ row }) => row.original.convertedOrgName ?? "—",
      },
      {
        accessorKey: "date",
        header: "Received",
        cell: ({ row }) => (
          <span className="text-sm text-muted-foreground">
            {formatDate(row.original.date)}
          </span>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <div className="flex items-end gap-3">
        <div className="space-y-1">
          <Label className="text-xs">Status</Label>
          <Select
            value={status}
            onValueChange={(v) => setStatus(v as LeadStatus | "all")}
          >
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All statuses</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="contacted">Contacted</SelectItem>
              <SelectItem value="qualified">Qualified</SelectItem>
              <SelectItem value="converted">Converted</SelectItem>
              <SelectItem value="rejected">Rejected</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={filtered}
        searchKey="name"
        searchPlaceholder="Search by name or email…"
        rowHref={(l) => `/leads/${l.id}`}
        emptyMessage="No leads found."
      />
    </div>
  );
}
