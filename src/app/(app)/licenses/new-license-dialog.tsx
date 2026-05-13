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
  purpose: z.string().min(1),
  allowedActiveAgencies: z.coerce.number().int().min(0),
  allowedActiveUsers: z.coerce.number().int().min(0),
  dueDate: z.string().min(1),
  lockdownOffset: z.coerce.number().int().min(0).default(30),
});

type FormInput = z.input<typeof schema>;
type FormValues = z.output<typeof schema>;

function defaultDueDate(): string {
  return new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .split("T")[0];
}

export function NewLicenseDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const form = useForm<FormInput, unknown, FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      organizationId: 0,
      purpose: "",
      allowedActiveAgencies: 1,
      allowedActiveUsers: 10,
      dueDate: defaultDueDate(),
      lockdownOffset: 30,
    },
  });

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/licenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        toast.error("Failed to issue license");
        return;
      }
      toast.success("License issued");
      setOpen(false);
      form.reset();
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
        <Plus className="mr-2 h-4 w-4" /> Issue license
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Issue new license</DialogTitle>
        </DialogHeader>
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="organizationId">Organization ID</Label>
              <Input
                id="organizationId"
                type="number"
                {...form.register("organizationId")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="purpose">Purpose</Label>
              <Input id="purpose" {...form.register("purpose")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="agencies">Allowed agencies</Label>
              <Input
                id="agencies"
                type="number"
                {...form.register("allowedActiveAgencies")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="users">Allowed users</Label>
              <Input
                id="users"
                type="number"
                {...form.register("allowedActiveUsers")}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="dueDate">Expires</Label>
              <Input id="dueDate" type="date" {...form.register("dueDate")} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="lockdownOffset">Lockdown offset (days)</Label>
              <Input
                id="lockdownOffset"
                type="number"
                {...form.register("lockdownOffset")}
              />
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
              {submitting ? "Issuing…" : "Issue"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
