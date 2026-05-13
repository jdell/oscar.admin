import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import type { LeadAuditEntry, LeadComment, LeadRequest } from "@/lib/types";
import { LeadStatusForm } from "./status-form";
import { LeadCommentsPanel } from "./comments-panel";

async function loadLead(id: string): Promise<LeadRequest | null> {
  try {
    return await api.get<LeadRequest>(`/leads/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

async function loadComments(id: string): Promise<LeadComment[]> {
  try {
    const result = await api.get<LeadComment[] | { items: LeadComment[] }>(
      `/leads/${id}/comments`,
    );
    return Array.isArray(result) ? result : result.items ?? [];
  } catch {
    return [];
  }
}

async function loadAudit(id: string): Promise<LeadAuditEntry[]> {
  try {
    const result = await api.get<LeadAuditEntry[] | { items: LeadAuditEntry[] }>(
      `/leads/${id}/audit`,
    );
    return Array.isArray(result) ? result : result.items ?? [];
  } catch {
    return [];
  }
}

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lead = await loadLead(id);
  if (!lead) notFound();

  const [comments, audit] = await Promise.all([
    loadComments(id),
    loadAudit(id),
  ]);

  return (
    <div className="space-y-6">
      <PageHeader
        title={lead.name}
        description={lead.email}
        action={
          <Badge variant="secondary" className="capitalize">
            {lead.status}
          </Badge>
        }
      />

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Row label="Contact">{lead.contactInfo}</Row>
            <Row label="Email">{lead.email}</Row>
            <Row label="Program">{lead.programInterest ?? "—"}</Row>
            <Row label="Public">{lead.isPublic ? "Yes" : "No"}</Row>
            <Row label="Received">{formatDateTime(lead.date)}</Row>
            <Row label="Converted">
              {lead.convertedOrgName ?? "—"}
            </Row>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Workflow</CardTitle>
          </CardHeader>
          <CardContent>
            <LeadStatusForm leadId={lead.id} status={lead.status} />
          </CardContent>
        </Card>
      </div>

      <LeadCommentsPanel leadId={lead.id} initial={comments} />

      <Card>
        <CardHeader>
          <CardTitle>Audit history</CardTitle>
        </CardHeader>
        <CardContent>
          {audit.length === 0 ? (
            <p className="text-sm text-muted-foreground">No audit entries.</p>
          ) : (
            <ul className="space-y-2 text-sm">
              {audit.map((entry) => (
                <li
                  key={entry.id}
                  className="flex items-start justify-between gap-2 border-b pb-2 last:border-0"
                >
                  <div>
                    <div className="font-medium">{entry.action}</div>
                    <div className="text-xs text-muted-foreground">
                      {entry.actor} ·{" "}
                      {formatDateTime(entry.timestamp)}
                    </div>
                    {entry.fromValue && (
                      <div className="text-xs">
                        {entry.fromValue} → {entry.toValue}
                      </div>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-2 py-1 border-b last:border-0">
      <span className="text-muted-foreground">{label}</span>
      <span>{children}</span>
    </div>
  );
}
