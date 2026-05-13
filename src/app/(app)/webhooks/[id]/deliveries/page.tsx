import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import type { WebhookDelivery } from "@/lib/types";

const STATUS_VARIANT: Record<
  WebhookDelivery["status"],
  "default" | "secondary" | "destructive" | "outline"
> = {
  delivered: "default",
  failed: "destructive",
  pending: "outline",
  retrying: "outline",
};

async function loadDeliveries(id: string): Promise<WebhookDelivery[]> {
  try {
    const result = await api.get<
      WebhookDelivery[] | { items: WebhookDelivery[] }
    >(`/webhooks/${id}/deliveries`);
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("deliveries fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function DeliveriesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const deliveries = await loadDeliveries(id);

  return (
    <div>
      <PageHeader
        title={`Webhook #${id} deliveries`}
        description={`${deliveries.length} delivery attempts`}
      />
      {deliveries.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No deliveries yet.
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {deliveries.map((d) => (
            <Card key={d.id}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm">
                  <code className="font-mono">{d.event}</code>
                </CardTitle>
                <div className="flex items-center gap-2">
                  {d.responseCode && (
                    <code className="text-xs rounded bg-muted px-1.5 py-0.5">
                      HTTP {d.responseCode}
                    </code>
                  )}
                  <Badge
                    variant={STATUS_VARIANT[d.status]}
                    className="capitalize"
                  >
                    {d.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {formatDateTime(d.deliveredAt ?? d.createdAt)}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-2 text-xs">
                <details>
                  <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                    Payload · {d.attempts} attempt(s)
                  </summary>
                  <pre className="mt-2 max-h-64 overflow-auto rounded-md border bg-muted p-2 text-xs">
                    {JSON.stringify(d.payload, null, 2)}
                  </pre>
                </details>
                {d.responseBody && (
                  <details>
                    <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                      Response body
                    </summary>
                    <pre className="mt-2 max-h-48 overflow-auto rounded-md border bg-muted p-2 text-xs">
                      {d.responseBody}
                    </pre>
                  </details>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
