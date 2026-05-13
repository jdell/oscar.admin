"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { Download } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils";
import type { AuditLogEntry } from "@/lib/types";

const ACTIONS = [
  "all",
  "create",
  "read",
  "update",
  "delete",
  "login",
  "logout",
  "export",
] as const;

export function AuditLogTable({
  entries,
  initialFilters,
}: {
  entries: AuditLogEntry[];
  initialFilters: { action?: string; entityType?: string };
}) {
  const router = useRouter();
  const [action, setAction] = useState(initialFilters.action ?? "all");
  const [entityType, setEntityType] = useState(initialFilters.entityType ?? "");

  function apply() {
    const sp = new URLSearchParams();
    if (action !== "all") sp.set("action", action);
    if (entityType) sp.set("entityType", entityType);
    const qs = sp.toString();
    router.push(`/compliance/audit${qs ? `?${qs}` : ""}`);
  }

  function exportCsv() {
    const header = [
      "id",
      "timestamp",
      "userEmail",
      "action",
      "entityType",
      "entityId",
      "ipAddress",
    ];
    const rows = entries.map((e) =>
      [
        e.id,
        e.timestamp,
        e.userEmail,
        e.action,
        e.entityType,
        e.entityId,
        e.ipAddress,
      ]
        .map((v) => `"${String(v).replace(/"/g, '""')}"`)
        .join(","),
    );
    const csv = [header.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `audit-${new Date().toISOString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const columns = useMemo<ColumnDef<AuditLogEntry>[]>(
    () => [
      {
        accessorKey: "timestamp",
        header: "Time",
        cell: ({ row }) => (
          <span className="text-xs text-muted-foreground">
            {formatDateTime(row.original.timestamp)}
          </span>
        ),
      },
      {
        accessorKey: "userEmail",
        header: "User",
        cell: ({ row }) => row.original.userEmail,
      },
      {
        accessorKey: "action",
        header: "Action",
        cell: ({ row }) => (
          <Badge variant="outline" className="capitalize">
            {row.original.action}
          </Badge>
        ),
      },
      {
        accessorKey: "entityType",
        header: "Entity",
        cell: ({ row }) => (
          <span>
            {row.original.entityType}
            {row.original.entityId && (
              <span className="text-muted-foreground"> #{row.original.entityId}</span>
            )}
          </span>
        ),
      },
      {
        accessorKey: "ipAddress",
        header: "IP",
        cell: ({ row }) => (
          <code className="text-xs">{row.original.ipAddress}</code>
        ),
      },
    ],
    [],
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <Label className="text-xs">Action</Label>
          <Select value={action} onValueChange={(v) => setAction(v ?? "all")}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {ACTIONS.map((a) => (
                <SelectItem key={a} value={a} className="capitalize">
                  {a}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1">
          <Label className="text-xs">Entity type</Label>
          <Input
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            placeholder="e.g. Patient"
            className="w-48"
          />
        </div>
        <Button onClick={apply} className="bg-indigo-600 hover:bg-indigo-700">
          Apply
        </Button>
        <Button variant="outline" onClick={exportCsv} className="ml-auto">
          <Download className="mr-2 h-4 w-4" /> Export CSV
        </Button>
      </div>
      <DataTable
        columns={columns}
        data={entries}
        emptyMessage="No audit entries match."
        pageSize={50}
      />
    </div>
  );
}
