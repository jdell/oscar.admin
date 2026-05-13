import { PageHeader } from "@/components/layout/page-header";
import { FhirViewer } from "./fhir-viewer";

export default function FhirViewerPage() {
  return (
    <div>
      <PageHeader
        title="FHIR viewer"
        description="Look up a Patient resource and inspect the raw FHIR JSON."
      />
      <FhirViewer />
    </div>
  );
}
