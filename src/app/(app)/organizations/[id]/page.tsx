import { notFound } from "next/navigation";
import Link from "next/link";
import { Edit, Building2 } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { Organization } from "@/lib/types";

async function loadOrganization(id: string): Promise<Organization | null> {
  try {
    return await api.get<Organization>(`/organizations/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export default async function OrganizationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const org = await loadOrganization(id);
  if (!org) notFound();

  return (
    <div>
      <PageHeader
        title={org.name}
        description={org.shortName ?? undefined}
        action={
          <Button asChild variant="outline">
            <Link href={`/organizations/${org.id}/edit`}>
              <Edit className="mr-2 h-4 w-4" /> Edit
            </Link>
          </Button>
        }
      />
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-indigo-600" /> Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Row label="Status">
              <Badge variant="secondary" className="capitalize">
                {org.status}
              </Badge>
            </Row>
            <Row label="Tier">{org.subscriptionTier ?? "—"}</Row>
            <Row label="Industry">{org.industry ?? "—"}</Row>
            <Row label="Website">
              {org.website ? (
                <a
                  href={org.website}
                  target="_blank"
                  rel="noreferrer"
                  className="text-indigo-600 hover:underline"
                >
                  {org.website}
                </a>
              ) : (
                "—"
              )}
            </Row>
            <Row label="Email">{org.businessEmail ?? "—"}</Row>
            <Row label="Phone">{org.phoneNumber ?? "—"}</Row>
            <Row label="Updated">{formatDate(org.updatedAt)}</Row>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Address</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <Row label="Line 1">{org.address1 ?? "—"}</Row>
            <Row label="Line 2">{org.address2 ?? "—"}</Row>
            <Row label="City">{org.city ?? "—"}</Row>
            <Row label="State">{org.state ?? "—"}</Row>
            <Row label="ZIP">{org.zipCode ?? "—"}</Row>
            {org.sourceLeadRequestId && (
              <Row label="From lead">
                <Link
                  href={`/leads/${org.sourceLeadRequestId}`}
                  className="text-indigo-600 hover:underline"
                >
                  #{org.sourceLeadRequestId}
                </Link>
              </Row>
            )}
          </CardContent>
        </Card>
      </div>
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
