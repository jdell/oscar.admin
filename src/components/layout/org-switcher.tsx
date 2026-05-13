"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Building2, Check, ChevronsUpDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { Organization } from "@/lib/types";
import { toast } from "sonner";

interface OrgSwitcherProps {
  organizations: Organization[];
  activeOrgId: string | null;
}

export function OrgSwitcher({ organizations, activeOrgId }: OrgSwitcherProps) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  const active = useMemo(
    () => organizations.find((o) => o.id === activeOrgId) ?? null,
    [organizations, activeOrgId],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return organizations;
    return organizations.filter(
      (o) =>
        o.name.toLowerCase().includes(q) ||
        (o.shortName ?? "").toLowerCase().includes(q),
    );
  }, [organizations, query]);

  function handleOpenChange(next: boolean) {
    setOpen(next);
    if (!next) setQuery("");
  }

  async function selectOrg(id: string) {
    setPending(id);
    try {
      const res = await fetch("/api/org-context", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ organizationId: id }),
      });
      if (!res.ok) {
        toast.error("Failed to switch organization");
        return;
      }
      setOpen(false);
      router.refresh();
    } finally {
      setPending(null);
    }
  }

  return (
    <DropdownMenu open={open} onOpenChange={handleOpenChange}>
      <DropdownMenuTrigger
        aria-label="Switch organization"
        render={
          <Button variant="outline" className="h-9 gap-2 max-w-[260px]" />
        }
      >
        <Building2 size={14} className="text-indigo-600 shrink-0" />
        <span className="truncate text-sm">
          {active ? active.name : "Select organization"}
        </span>
        <ChevronsUpDown size={14} className="ml-auto opacity-60" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[320px] p-2">
        <div className="relative mb-2">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground"
          />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search organizations…"
            className="pl-8 h-8 text-sm"
            autoFocus
          />
        </div>
        <div className="max-h-72 overflow-y-auto -mx-2 px-1">
          {filtered.length === 0 && (
            <div className="py-6 text-center text-sm text-muted-foreground">
              No organizations match.
            </div>
          )}
          <ul className="space-y-0.5">
            {filtered.map((org) => {
              const selected = org.id === activeOrgId;
              return (
                <li key={org.id}>
                  <button
                    type="button"
                    disabled={pending != null}
                    onClick={() => selectOrg(org.id)}
                    className={cn(
                      "flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm hover:bg-accent",
                      selected && "bg-accent",
                    )}
                  >
                    <div className="h-7 w-7 rounded bg-indigo-100 text-indigo-700 flex items-center justify-center text-[10px] font-semibold shrink-0">
                      {(org.shortName ?? org.name).slice(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">
                        {org.name}
                      </div>
                      {org.status && (
                        <div className="text-[11px] text-muted-foreground capitalize">
                          {org.status}
                        </div>
                      )}
                    </div>
                    {selected && (
                      <Check size={14} className="text-indigo-600 shrink-0" />
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mt-2 border-t pt-2 text-[11px] text-muted-foreground px-1">
          {organizations.length} organizations
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
