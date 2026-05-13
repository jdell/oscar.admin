"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import type { ColumnDef } from "@tanstack/react-table";
import { toast } from "sonner";
import { ListTree } from "lucide-react";
import { DataTable } from "@/components/data-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRelative } from "@/lib/utils";
import type { WebhookSubscription, WebhookStatus } from "@/lib/types";

const STATUS_VARIANT: Record<WebhookStatus, "default" | "secondary" | "destructive"> = {
  active: "default",
  paused: "secondary",
  failed: "destructive",
};

export function WebhooksTable({ data }: { data: WebhookSubscription[] }) {
  const router = useRouter();

  async function toggle(w: WebhookSubscription) {
    const action = w.status === "active" ? "pause" : "activate";
    const res = await fetch(`/api/webhooks/${w.id}/${action}`, {
      method: "POST",
    });
    if (!res.ok) {
      toast.error(`Failed to ${action}`);
      return;
    }
    toast.success(`Webhook ${action}d`);
    router.refresh();
  }

  const columns = useMemo<ColumnDef<WebhookSubscription>[]>(
    () => [
      {
        accessorKey: "url",
        header: "URL",
        cell: ({ row }) => (
          <code className="text-xs">{row.original.url}</code>
        ),
      },
      {
        accessorKey: "events",
        header: "Events",
        cell: ({ row }) => (
          <div className="flex flex-wrap gap-1">
            {row.original.events.slice(0, 3).map((ev) => (
              <Badge key={ev} variant="outline" className="text-xs">
                {ev}
              </Badge>
            ))}
            {row.original.events.length > 3 && (
              <span className="text-xs text-muted-foreground">
                +{row.original.events.length - 3}
              </span>
            )}
          </div>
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
            {row.original.status}
          </Badge>
        ),
      },
      {
        accessorKey: "lastDeliveryAt",
        header: "Last delivery",
        cell: ({ row }) => formatRelative(row.original.lastDeliveryAt),
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                toggle(row.original);
              }}
            >
              {row.original.status === "active" ? "Pause" : "Activate"}
            </Button>
            <Button asChild size="sm" variant="ghost">
              <a
                href={`/webhooks/${row.original.id}/deliveries`}
                onClick={(e) => e.stopPropagation()}
              >
                <ListTree className="mr-1 h-3 w-3" /> Deliveries
              </a>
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
      searchKey="url"
      searchPlaceholder="Search by URL…"
      emptyMessage="No webhooks configured."
    />
  );
}
