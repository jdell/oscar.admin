import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { api, ApiError } from "@/lib/api";
import type { OrgHierarchyNode } from "@/lib/types";
import { HierarchyTree } from "./hierarchy-tree";

async function loadHierarchy(): Promise<OrgHierarchyNode[]> {
  try {
    const result = await api.get<
      OrgHierarchyNode[] | { items: OrgHierarchyNode[] }
    >("/org-hierarchy");
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("hierarchy fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function OrgHierarchyPage() {
  const tree = await loadHierarchy();

  return (
    <div>
      <PageHeader
        title="Organization hierarchy"
        description="Tree view of organizations and their parent/child relationships."
      />
      {tree.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            No hierarchy data available.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-4">
            <HierarchyTree nodes={tree} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}
