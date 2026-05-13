"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { AlertTriangle, Copy, Plus } from "lucide-react";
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
import type { ApiKeyCreated } from "@/lib/types";

const SCOPES = [
  "read:organizations",
  "write:organizations",
  "read:participants",
  "write:participants",
  "read:audit",
  "admin:platform",
];

const schema = z.object({
  name: z.string().min(1),
  scopes: z.array(z.string()).min(1, "Pick at least one scope"),
});

type FormValues = z.infer<typeof schema>;

export function NewApiKeyDialog() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<ApiKeyCreated | null>(null);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", scopes: [] },
  });

  function toggleScope(s: string) {
    const current = form.getValues("scopes");
    form.setValue(
      "scopes",
      current.includes(s) ? current.filter((x) => x !== s) : [...current, s],
    );
  }

  const onSubmit = form.handleSubmit(async (values) => {
    setSubmitting(true);
    try {
      const res = await fetch("/api/api-keys", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) {
        toast.error("Failed to create key");
        return;
      }
      const data = (await res.json()) as ApiKeyCreated;
      setCreated(data);
      router.refresh();
    } finally {
      setSubmitting(false);
    }
  });

  function close() {
    setCreated(null);
    setOpen(false);
    form.reset();
  }

  async function copySecret() {
    if (!created) return;
    try {
      await navigator.clipboard.writeText(created.secret);
      toast.success("Secret copied");
    } catch {
      toast.error("Copy failed");
    }
  }

  const selected = form.watch("scopes");

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? setOpen(true) : close())}>
      <DialogTrigger
        render={<Button className="bg-indigo-600 hover:bg-indigo-700" />}
      >
        <Plus className="mr-2 h-4 w-4" /> New API key
      </DialogTrigger>
      <DialogContent>
        {created ? (
          <>
            <DialogHeader>
              <DialogTitle>Key created — copy now</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
                <p>
                  This secret is shown only once. Store it in a secure place
                  before closing this dialog.
                </p>
              </div>
              <div className="space-y-1">
                <Label>Secret</Label>
                <div className="flex gap-2">
                  <code className="flex-1 rounded-md border bg-muted px-3 py-2 text-xs break-all">
                    {created.secret}
                  </code>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={copySecret}
                  >
                    <Copy className="mr-1 h-3 w-3" /> Copy
                  </Button>
                </div>
              </div>
              <div className="space-y-1">
                <Label>Prefix</Label>
                <code className="block rounded-md border bg-muted px-3 py-2 text-xs">
                  {created.key.prefix}
                </code>
              </div>
            </div>
            <DialogFooter>
              <Button
                onClick={close}
                className="bg-indigo-600 hover:bg-indigo-700"
              >
                Done
              </Button>
            </DialogFooter>
          </>
        ) : (
          <>
            <DialogHeader>
              <DialogTitle>New API key</DialogTitle>
            </DialogHeader>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input id="name" {...form.register("name")} />
                {form.formState.errors.name && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.name.message}
                  </p>
                )}
              </div>
              <div className="space-y-2">
                <Label>Scopes</Label>
                <div className="grid gap-2 sm:grid-cols-2 rounded-md border p-3">
                  {SCOPES.map((s) => (
                    <label
                      key={s}
                      className="flex items-center gap-2 text-sm cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(s)}
                        onChange={() => toggleScope(s)}
                      />
                      <code className="font-mono">{s}</code>
                    </label>
                  ))}
                </div>
                {form.formState.errors.scopes && (
                  <p className="text-xs text-destructive">
                    {form.formState.errors.scopes.message}
                  </p>
                )}
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={close}>
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={submitting}
                  className="bg-indigo-600 hover:bg-indigo-700"
                >
                  {submitting ? "Creating…" : "Create"}
                </Button>
              </DialogFooter>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
