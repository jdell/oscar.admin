import { PageHeader } from "@/components/layout/page-header";
import { TelehealthForm } from "../telehealth-form";

export default function NewTelehealthPage() {
  return (
    <div>
      <PageHeader
        title="New telehealth room"
        description="Schedule a video session."
      />
      <TelehealthForm />
    </div>
  );
}
