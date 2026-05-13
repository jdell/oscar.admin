import { notFound } from "next/navigation";
import { PageHeader } from "@/components/layout/page-header";
import { api, ApiError } from "@/lib/api";
import type { Organization } from "@/lib/types";
import { OrganizationForm } from "../../organization-form";

async function load(id: string): Promise<Organization | null> {
  try {
    return await api.get<Organization>(`/organizations/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export default async function EditOrganizationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const org = await load(id);
  if (!org) notFound();
  return (
    <div>
      <PageHeader title={`Edit ${org.name}`} />
      <OrganizationForm organization={org} />
    </div>
  );
}
