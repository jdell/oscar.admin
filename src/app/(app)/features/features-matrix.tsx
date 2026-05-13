"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import type {
  FeatureFlag,
  OrgFeatureFlag,
  Organization,
} from "@/lib/types";

export function FeaturesMatrix({
  features,
  orgs,
  orgFeatures,
}: {
  features: FeatureFlag[];
  orgs: Organization[];
  orgFeatures: OrgFeatureFlag[];
}) {
  const router = useRouter();
  const [orgId, setOrgId] = useState<string>(orgs[0]?.id ?? "");
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<string | null>(null);

  const enabledMap = useMemo(() => {
    const map = new Map<string, boolean>();
    for (const of of orgFeatures) {
      if (String(of.organizationId) === orgId) {
        map.set(of.featureKey, of.enabled);
      }
    }
    return map;
  }, [orgFeatures, orgId]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return features;
    return features.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.key.toLowerCase().includes(q),
    );
  }, [features, query]);

  async function toggle(feature: FeatureFlag, enabled: boolean) {
    if (!orgId) {
      toast.error("Select an organization first");
      return;
    }
    setPending(feature.key);
    try {
      const res = await fetch("/api/features/toggle", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          organizationId: Number(orgId),
          featureId: feature.id,
          featureKey: feature.key,
          enabled,
        }),
      });
      if (!res.ok) {
        toast.error("Failed to update feature");
        return;
      }
      toast.success(`${feature.name} ${enabled ? "enabled" : "disabled"}`);
      router.refresh();
    } finally {
      setPending(null);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Feature flags</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex flex-wrap items-end gap-3">
          <div className="space-y-1">
            <Label className="text-xs">Organization</Label>
            <Select value={orgId} onValueChange={(v) => setOrgId(v ?? "")}>
              <SelectTrigger className="w-72">
                <SelectValue placeholder="Select org" />
              </SelectTrigger>
              <SelectContent>
                {orgs.map((o) => (
                  <SelectItem key={o.id} value={o.id}>
                    {o.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1 flex-1 min-w-48">
            <Label className="text-xs">Search</Label>
            <Input
              placeholder="Search features…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <ul className="divide-y rounded-md border bg-background">
          {filtered.length === 0 && (
            <li className="p-4 text-sm text-muted-foreground">
              No features found.
            </li>
          )}
          {filtered.map((f) => {
            const enabled = enabledMap.get(f.key) ?? f.defaultEnabled ?? false;
            return (
              <li
                key={f.id}
                className="flex items-center justify-between gap-4 p-3"
              >
                <div className="min-w-0">
                  <div className="font-medium text-sm">{f.name}</div>
                  <div className="text-xs text-muted-foreground">
                    <code className="font-mono">{f.key}</code>
                    {f.description ? ` — ${f.description}` : ""}
                  </div>
                </div>
                <Switch
                  checked={enabled}
                  onCheckedChange={(v) => toggle(f, v)}
                  disabled={pending === f.key || !orgId}
                />
              </li>
            );
          })}
        </ul>
      </CardContent>
    </Card>
  );
}
