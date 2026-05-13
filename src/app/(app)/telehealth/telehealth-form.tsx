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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const schema = z.object({
  participantId: z.coerce.number().int().positive(),
  providerId: z.coerce.number().int().positive(),
  scheduledAt: z.string().min(1),
  durationMinutes: z.coerce.number().int().min(5).max(240),
  sessionType: z.enum(["consultation", "follow_up", "screening", "therapy"]),
  consentTracked: z.boolean(),
  notes: z.string().optional(),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

export function TelehealthForm() {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      participantId: 0,
      providerId: 0,
      scheduledAt: "",
      durationMinutes: 30,
      sessionType: "consultation",
      consentTracked: true,
      notes: "",
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/telehealth/rooms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        toast.error("Failed to create room");
        return;
      }
      toast.success("Room created");
      router.push("/telehealth");
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <form onSubmit={onSubmit} className="space-y-6 max-w-2xl">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="participantId">Participant ID</Label>
          <Input
            id="participantId"
            type="number"
            {...form.register("participantId")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="providerId">Provider ID</Label>
          <Input
            id="providerId"
            type="number"
            {...form.register("providerId")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="scheduledAt">Scheduled at</Label>
          <Input
            id="scheduledAt"
            type="datetime-local"
            {...form.register("scheduledAt")}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="durationMinutes">Duration (min)</Label>
          <Input
            id="durationMinutes"
            type="number"
            {...form.register("durationMinutes")}
          />
        </div>
        <div className="space-y-2">
          <Label>Session type</Label>
          <Select
            value={form.watch("sessionType")}
            onValueChange={(v) =>
              form.setValue("sessionType", v as FormValues["sessionType"])
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="consultation">Consultation</SelectItem>
              <SelectItem value="follow_up">Follow up</SelectItem>
              <SelectItem value="screening">Screening</SelectItem>
              <SelectItem value="therapy">Therapy</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2 flex items-center justify-between rounded-md border px-3 py-2">
          <Label htmlFor="consentTracked">Track HIPAA consent</Label>
          <Switch
            id="consentTracked"
            checked={form.watch("consentTracked")}
            onCheckedChange={(v) => form.setValue("consentTracked", v)}
          />
        </div>
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="notes">Notes</Label>
          <textarea
            id="notes"
            rows={3}
            className="w-full rounded-md border bg-background p-2 text-sm"
            {...form.register("notes")}
          />
        </div>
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
