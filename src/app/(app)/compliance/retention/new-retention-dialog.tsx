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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";

const schema = z.object({
  entityType: z.string().min(1),
  retentionPeriod: z.coerce.number().int().min(1),
  retentionUnit: z.enum(["days", "months", "years"]),
  autoPurgeEnabled: z.boolean(),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

export function NewRetentionDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      entityType: "",
      retentionPeriod: 7,
      retentionUnit: "years",
      autoPurgeEnabled: false,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/compliance/retention", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        toast.error("Failed to create policy");
        return;
      }
      toast.success("Policy created");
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
        <Plus className="mr-2 h-4 w-4" /> New policy
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New retention policy</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="entityType">Entity type</Label>
            <Input
              id="entityType"
              placeholder="e.g. Patient, AuditLog"
              {...form.register("entityType")}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="retentionPeriod">Period</Label>
              <Input
                id="retentionPeriod"
                type="number"
                {...form.register("retentionPeriod")}
              />
            </div>
            <div className="space-y-1.5">
              <Label>Unit</Label>
              <Select
                value={form.watch("retentionUnit")}
                onValueChange={(v) =>
                  form.setValue("retentionUnit", v as FormValues["retentionUnit"])
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="days">Days</SelectItem>
                  <SelectItem value="months">Months</SelectItem>
                  <SelectItem value="years">Years</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <Label htmlFor="autoPurgeEnabled">Auto-purge</Label>
            <Switch
              id="autoPurgeEnabled"
              checked={form.watch("autoPurgeEnabled")}
              onCheckedChange={(v) => form.setValue("autoPurgeEnabled", v)}
            />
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
              {submitting ? "Saving…" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
