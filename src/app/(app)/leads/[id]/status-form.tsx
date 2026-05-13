"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import type { LeadStatus } from "@/lib/types";

const STATUSES: LeadStatus[] = [
  "new",
  "contacted",
  "qualified",
  "converted",
  "rejected",
  "archived",
];

export function LeadStatusForm({
  leadId,
  status,
}: {
  leadId: number;
  status: LeadStatus;
}) {
  const router = useRouter();
  const [current, setCurrent] = useState<LeadStatus>(status);
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const res = await fetch(`/api/leads/${leadId}/status`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: current }),
      });
      if (!res.ok) {
        toast.error("Failed to update status");
        return;
      }
      toast.success("Status updated");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function convert() {
    setSaving(true);
    try {
      const res = await fetch(`/api/leads/${leadId}/convert`, {
        method: "POST",
      });
      if (!res.ok) {
        toast.error("Failed to convert lead");
        return;
      }
      toast.success("Lead converted to organization");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label className="text-xs">Status</Label>
        <Select
          value={current}
          onValueChange={(v) => setCurrent(v as LeadStatus)}
        >
          <SelectTrigger>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex gap-2">
        <Button
          size="sm"
          onClick={save}
          disabled={saving || current === status}
          className="bg-indigo-600 hover:bg-indigo-700"
        >
          {saving ? "Saving…" : "Save"}
        </Button>
        <Button
          size="sm"
          variant="outline"
          onClick={convert}
          disabled={saving || status === "converted"}
        >
          Convert to org
        </Button>
      </div>
    </div>
  );
}
