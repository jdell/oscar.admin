"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ALL_EVENTS = [
  "organization.created",
  "organization.updated",
  "lead.created",
  "lead.converted",
  "license.issued",
  "license.expired",
  "user.created",
  "user.deactivated",
  "telehealth.scheduled",
  "telehealth.completed",
  "audit.high_risk",
];

const schema = z.object({
  url: z.string().url(),
  description: z.string().optional(),
  events: z.array(z.string()).min(1, "Pick at least one event"),
});

type FormValues = z.infer<typeof schema>;

export function WebhookForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { url: "", description: "", events: [] },
  });

  function toggleEvent(ev: string) {
    const current = form.getValues("events");
    if (current.includes(ev)) {
      form.setValue(
        "events",
        current.filter((e) => e !== ev),
      );
    } else {
      form.setValue("events", [...current, ev]);
    }
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/webhooks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        toast.error("Failed to create webhook");
        return;
      }
      toast.success("Webhook created");
      router.push("/webhooks");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  });

  const selected = form.watch("events");

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-2xl">
      <div className="space-y-2">
        <Label htmlFor="url">Endpoint URL</Label>
        <Input
          id="url"
          placeholder="https://example.com/webhooks/oscar"
          {...form.register("url")}
        />
        {form.formState.errors.url && (
          <p className="text-xs text-destructive">
            {form.formState.errors.url.message}
          </p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <Input id="description" {...form.register("description")} />
      </div>
      <div className="space-y-2">
        <Label>Events</Label>
        <div className="grid gap-2 sm:grid-cols-2 rounded-md border p-3">
          {ALL_EVENTS.map((ev) => (
            <label
              key={ev}
              className="flex items-center gap-2 text-sm cursor-pointer"
            >
              <input
                type="checkbox"
                checked={selected.includes(ev)}
                onChange={() => toggleEvent(ev)}
              />
              <code className="font-mono">{ev}</code>
            </label>
          ))}
        </div>
        {form.formState.errors.events && (
          <p className="text-xs text-destructive">
            {form.formState.errors.events.message}
          </p>
        )}
      </div>
      <div className="flex gap-2">
        <Button
          type="submit"
          disabled={submitting}
          className="bg-indigo-600 hover:bg-indigo-700"
        >
          {submitting ? "Saving…" : "Create"}
        </Button>
        <Button type="button" variant="outline" onClick={() => router.back()}>
          Cancel
        </Button>
      </div>
    </form>
  );
}
