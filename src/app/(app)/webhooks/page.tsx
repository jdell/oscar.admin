import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import type { WebhookSubscription } from "@/lib/types";
import { WebhooksTable } from "./webhooks-table";

async function loadWebhooks(): Promise<WebhookSubscription[]> {
  try {
    const result = await api.get<
      WebhookSubscription[] | { items: WebhookSubscription[] }
    >("/webhooks");
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("webhooks fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function WebhooksPage() {
  const webhooks = await loadWebhooks();
  return (
    <div>
      <PageHeader
        title="Webhooks"
        description="HTTP endpoints that receive platform event notifications."
        action={
          <Button asChild className="bg-indigo-600 hover:bg-indigo-700">
            <Link href="/webhooks/new">
              <Plus className="mr-2 h-4 w-4" /> New webhook
            </Link>
          </Button>
        }
      />
      <WebhooksTable data={webhooks} />
    </div>
  );
}
