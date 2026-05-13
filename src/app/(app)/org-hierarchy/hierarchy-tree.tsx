"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Building2, Users, MapPin } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { OrgHierarchyNode } from "@/lib/types";

export function HierarchyTree({ nodes }: { nodes: OrgHierarchyNode[] }) {
  return (
    <ul className="space-y-1">
      {nodes.map((n) => (
        <TreeNode key={n.id} node={n} depth={0} />
      ))}
    </ul>
  );
}

function TreeNode({ node, depth }: { node: OrgHierarchyNode; depth: number }) {
  const [expanded, setExpanded] = useState(depth < 1);
  const hasChildren = node.children.length > 0;

  return (
    <li>
      <div
        className={cn(
          "group flex items-center gap-2 rounded-md py-1.5 px-2 text-sm hover:bg-accent",
        )}
        style={{ paddingLeft: depth * 20 + 8 }}
      >
        {hasChildren ? (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-label={expanded ? "Collapse" : "Expand"}
            className="text-muted-foreground"
          >
            {expanded ? (
              <ChevronDown size={14} />
            ) : (
              <ChevronRight size={14} />
            )}
          </button>
        ) : (
          <span className="w-3.5" />
        )}
        <Building2 size={14} className="text-indigo-600 shrink-0" />
        <span className="font-medium flex-1">{node.name}</span>
        <Badge variant="secondary" className="capitalize">
          {node.status}
        </Badge>
        <span className="hidden sm:inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Users size={12} /> {node.userCount}
        </span>
        <span className="hidden sm:inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Building2 size={12} /> {node.agencyCount}
        </span>
        {node.location && (
          <span className="hidden md:inline-flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin size={12} /> {node.location}
          </span>
        )}
      </div>
      {hasChildren && expanded && (
        <ul className="space-y-1">
          {node.children.map((c) => (
            <TreeNode key={c.id} node={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}
