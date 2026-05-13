import {
  ShieldCheck,
  Lock,
  FileText,
  Database,
  AlertTriangle,
} from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { api, ApiError } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import type { HipaaStatus } from "@/lib/types";

async function loadStatus(): Promise<HipaaStatus | null> {
  try {
    return await api.get<HipaaStatus>("/compliance/hipaa");
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("hipaa fetch failed", error.status, error.body);
    }
    return null;
  }
}

export default async function CompliancePage() {
  const status = await loadStatus();

  if (!status) {
    return (
      <div>
        <PageHeader title="HIPAA dashboard" />
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Compliance data is unavailable.
          </CardContent>
        </Card>
      </div>
    );
  }

  const score = Math.round(status.complianceScore * 100);

  return (
    <div className="space-y-6">
      <PageHeader
        title="HIPAA dashboard"
        description="Compliance posture across the platform."
      />

      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center gap-2 text-sm">
              <ShieldCheck className="h-4 w-4 text-indigo-600" />
              Compliance score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{score}%</div>
            <Progress value={score} className="mt-2" />
          </CardContent>
        </Card>
        <Stat
          title="Retention policies"
          value={status.activeRetentionPolicies}
          icon={<Database className="h-4 w-4 text-indigo-600" />}
        />
        <Stat
          title="Pending reviews"
          value={status.pendingReviews}
          icon={<FileText className="h-4 w-4 text-amber-600" />}
        />
        <Stat
          title="Recent incidents"
          value={status.recentIncidents}
          icon={<AlertTriangle className="h-4 w-4 text-red-600" />}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lock className="h-4 w-4 text-indigo-600" />
            Encryption status
          </CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
          <Row label="At rest">
            <span className="flex items-center gap-2">
              <Badge
                variant={status.encryption.atRestEnabled ? "default" : "destructive"}
              >
                {status.encryption.atRestEnabled ? "Enabled" : "Disabled"}
              </Badge>
              <code className="text-xs">
                {status.encryption.atRestAlgorithm}
              </code>
            </span>
          </Row>
          <Row label="In transit">
            <span className="flex items-center gap-2">
              <Badge
                variant={
                  status.encryption.inTransitEnabled ? "default" : "destructive"
                }
              >
                {status.encryption.inTransitEnabled ? "Enabled" : "Disabled"}
              </Badge>
              <code className="text-xs">
                {status.encryption.inTransitProtocol}
              </code>
            </span>
          </Row>
          <Row label="Last key rotation">
            {formatDate(status.encryption.lastKeyRotation)}
          </Row>
          <Row label="Next key rotation">
            {formatDate(status.encryption.nextKeyRotation)}
          </Row>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Business Associate Agreements</CardTitle>
        </CardHeader>
        <CardContent>
          {status.baas.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No BAAs on file.
            </p>
          ) : (
            <ul className="divide-y">
              {status.baas.map((baa) => (
                <li key={baa.id} className="flex items-center justify-between py-2 text-sm">
                  <div>
                    <div className="font-medium">{baa.vendorName}</div>
                    <div className="text-xs text-muted-foreground">
                      Signed {formatDate(baa.signedAt)}
                      {baa.expiresAt && ` · expires ${formatDate(baa.expiresAt)}`}
                    </div>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {baa.status}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Stat({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm">
          {icon}
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">{value}</div>
      </CardContent>
    </Card>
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
