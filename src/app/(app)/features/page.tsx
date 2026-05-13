import { PageHeader } from "@/components/layout/page-header";
import { api, ApiError } from "@/lib/api";
import type { FeatureFlag, OrgFeatureFlag, Organization } from "@/lib/types";
import { FeaturesMatrix } from "./features-matrix";

async function loadFeatures(): Promise<FeatureFlag[]> {
  try {
    const result = await api.get<FeatureFlag[] | { items: FeatureFlag[] }>(
      "/features",
    );
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("features fetch failed", error.status, error.body);
    }
    return [];
  }
}

async function loadOrgFeatures(): Promise<OrgFeatureFlag[]> {
  try {
    const result = await api.get<
      OrgFeatureFlag[] | { items: OrgFeatureFlag[] }
    >("/features/organizations");
    return Array.isArray(result) ? result : result.items ?? [];
  } catch {
    return [];
  }
}

async function loadOrgs(): Promise<Organization[]> {
  try {
    const result = await api.get<Organization[] | { items: Organization[] }>(
      "/organizations",
    );
    return Array.isArray(result) ? result : result.items ?? [];
  } catch {
    return [];
  }
}

export default async function FeaturesPage() {
  const [features, orgFeatures, orgs] = await Promise.all([
    loadFeatures(),
    loadOrgFeatures(),
    loadOrgs(),
  ]);
  return (
    <div>
      <PageHeader
        title="Feature flags"
        description="Toggle features per organization."
      />
      <FeaturesMatrix
        features={features}
        orgs={orgs}
        orgFeatures={orgFeatures}
      />
    </div>
  );
}
