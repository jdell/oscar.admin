import { PageHeader } from "@/components/layout/page-header";
import { api, ApiError } from "@/lib/api";
import type { License } from "@/lib/types";
import { LicensesTable } from "./licenses-table";
import { NewLicenseDialog } from "./new-license-dialog";

async function loadLicenses(): Promise<License[]> {
  try {
    const result = await api.get<License[] | { items: License[] }>("/licenses");
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("licenses fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function LicensesPage() {
  const licenses = await loadLicenses();
  return (
    <div>
      <PageHeader
        title="Licenses"
        description="Issue and manage organization licenses."
        action={<NewLicenseDialog />}
      />
      <LicensesTable data={licenses} />
    </div>
  );
}
