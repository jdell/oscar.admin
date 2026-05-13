import { PageHeader } from "@/components/layout/page-header";
import { WebhookForm } from "../webhook-form";

export default function NewWebhookPage() {
  return (
    <div>
      <PageHeader
        title="New webhook"
        description="Subscribe an HTTPS endpoint to platform events."
      />
      <WebhookForm />
    </div>
  );
}
