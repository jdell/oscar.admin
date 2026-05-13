import { PageHeader } from "@/components/layout/page-header";
import { OrganizationForm } from "../organization-form";

export default function NewOrganizationPage() {
  return (
    <div>
      <PageHeader
        title="New organization"
        description="Create a new tenant on the platform."
      />
      <OrganizationForm />
    </div>
  );
}
