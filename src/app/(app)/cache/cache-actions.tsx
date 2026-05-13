"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { RefreshCcw, Trash2 } from "lucide-react";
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

export function CacheActions() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [prefix, setPrefix] = useState("");
  const [flushing, setFlushing] = useState(false);

  async function flush() {
    if (!confirm("Flush the entire cache?")) return;
    setFlushing(true);
    try {
      const res = await fetch("/api/cache/flush", { method: "POST" });
      if (!res.ok) {
        toast.error("Flush failed");
        return;
      }
      toast.success("Cache flushed");
      router.refresh();
    } finally {
      setFlushing(false);
    }
  }

  async function invalidate() {
    if (!prefix.trim()) return;
    const res = await fetch("/api/cache/invalidate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ prefix }),
    });
    if (!res.ok) {
      toast.error("Invalidate failed");
      return;
    }
    toast.success(`Invalidated keys with prefix "${prefix}"`);
    setPrefix("");
    setOpen(false);
    router.refresh();
  }

  return (
    <div className="flex gap-2">
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogTrigger
          render={<Button variant="outline" />}
        >
          <RefreshCcw className="mr-2 h-4 w-4" /> Invalidate prefix
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Invalidate by prefix</DialogTitle>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor="prefix">Key prefix</Label>
            <Input
              id="prefix"
              placeholder="e.g. organizations:"
              value={prefix}
              onChange={(e) => setPrefix(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button
              disabled={!prefix.trim()}
              onClick={invalidate}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              Invalidate
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <Button variant="destructive" onClick={flush} disabled={flushing}>
        <Trash2 className="mr-2 h-4 w-4" /> {flushing ? "Flushing…" : "Flush all"}
      </Button>
    </div>
  );
}
