import Link from "next/link";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import type { TelehealthRoom } from "@/lib/types";
import { TelehealthTable } from "./telehealth-table";

async function loadRooms(): Promise<TelehealthRoom[]> {
  try {
    const result = await api.get<TelehealthRoom[] | { items: TelehealthRoom[] }>(
      "/telehealth/rooms",
    );
    return Array.isArray(result) ? result : result.items ?? [];
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("telehealth fetch failed", error.status, error.body);
    }
    return [];
  }
}

export default async function TelehealthPage() {
  const rooms = await loadRooms();
  return (
    <div>
      <PageHeader
        title="Telehealth rooms"
        description="Scheduled and active video sessions."
        action={
          <Button asChild className="bg-indigo-600 hover:bg-indigo-700">
            <Link href="/telehealth/new">
              <Plus className="mr-2 h-4 w-4" /> New room
            </Link>
          </Button>
        }
      />
      <TelehealthTable data={rooms} />
    </div>
  );
}
