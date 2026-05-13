"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const schema = z.object({
  organizationId: z.coerce.number().int().positive(),
  endpoint: z.string().min(1),
  requestsPerMinute: z.coerce.number().int().min(1),
  burst: z.coerce.number().int().min(1),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

export function NewRateLimitDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      organizationId: 0,
      endpoint: "",
      requestsPerMinute: 60,
      burst: 10,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/rate-limits", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        toast.error("Save failed");
        return;
      }
      toast.success("Override saved");
      form.reset();
      setOpen(false);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={<Button className="bg-indigo-600 hover:bg-indigo-700" />}
      >
        <Plus className="mr-2 h-4 w-4" /> New override
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New rate-limit override</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="organizationId">Organization ID</Label>
            <Input
              id="organizationId"
              type="number"
              {...form.register("organizationId")}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="endpoint">Endpoint</Label>
            <Input
              id="endpoint"
              placeholder="/api/participants"
              {...form.register("endpoint")}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="requestsPerMinute">Requests / min</Label>
              <Input
                id="requestsPerMinute"
                type="number"
                {...form.register("requestsPerMinute")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="burst">Burst</Label>
              <Input id="burst" type="number" {...form.register("burst")} />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              {submitting ? "Saving…" : "Save"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
