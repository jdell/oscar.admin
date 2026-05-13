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
import { formatDateTime } from "@/lib/utils";
import type { TelehealthRoom, TelehealthStatus } from "@/lib/types";

const STATUS_VARIANT: Record<TelehealthStatus, "default" | "secondary" | "outline" | "destructive"> = {
  scheduled: "outline",
  in_progress: "default",
  completed: "secondary",
  cancelled: "destructive",
  no_show: "destructive",
};

export function TelehealthTable({ data }: { data: TelehealthRoom[] }) {
  const [status, setStatus] = useState<TelehealthStatus | "all">("all");
  const filtered = useMemo(
    () => (status === "all" ? data : data.filter((r) => r.status === status)),
    [data, status],
  );

  const columns = useMemo<ColumnDef<TelehealthRoom>[]>(
    () => [
      {
        accessorKey: "participantName",
        header: "Participant",
        cell: ({ row }) => (
          <span className="font-medium">{row.original.participantName}</span>
        ),
      },
      {
        accessorKey: "providerName",
        header: "Provider",
      },
      {
        accessorKey: "scheduledAt",
        header: "Scheduled",
        cell: ({ row }) => formatDateTime(row.original.scheduledAt),
      },
      {
        accessorKey: "durationMinutes",
        header: "Duration",
        cell: ({ row }) => `${row.original.durationMinutes}m`,
      },
      {
        accessorKey: "sessionType",
        header: "Type",
        cell: ({ row }) => (
          <Badge variant="outline" className="capitalize">
            {row.original.sessionType.replace("_", " ")}
          </Badge>
        ),
      },
      {
        accessorKey: "status",
        header: "Status",
        cell: ({ row }) => (
          <Badge
            variant={STATUS_VARIANT[row.original.status] ?? "secondary"}
            className="capitalize"
          >
            {row.original.status.replace("_", " ")}
          </Badge>
        ),
      },
      {
        accessorKey: "consentTracked",
        header: "Consent",
        cell: ({ row }) => (row.original.consentTracked ? "Yes" : "No"),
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
            onValueChange={(v) => setStatus(v as TelehealthStatus | "all")}
          >
            <SelectTrigger className="w-44">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="scheduled">Scheduled</SelectItem>
              <SelectItem value="in_progress">In progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
              <SelectItem value="no_show">No show</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <DataTable
        columns={columns}
        data={filtered}
        searchKey="participantName"
        searchPlaceholder="Search by participant…"
        rowHref={(r) => `/telehealth/${r.id}`}
        emptyMessage="No rooms scheduled."
      />
    </div>
  );
}
