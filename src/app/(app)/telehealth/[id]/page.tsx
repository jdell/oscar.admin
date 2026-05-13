import { notFound } from "next/navigation";
import { Copy, Video } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { api, ApiError } from "@/lib/api";
import { formatDateTime } from "@/lib/utils";
import type { TelehealthRoom } from "@/lib/types";
import { CopyButton } from "./copy-button";

async function load(id: string): Promise<TelehealthRoom | null> {
  try {
    return await api.get<TelehealthRoom>(`/telehealth/rooms/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export default async function TelehealthRoomPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const room = await load(id);
  if (!room) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${room.participantName} · ${room.providerName}`}
        description={formatDateTime(room.scheduledAt)}
        action={
          <Badge variant="secondary" className="capitalize">
            {room.status.replace("_", " ")}
          </Badge>
        }
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Video className="h-4 w-4 text-indigo-600" /> Join link
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {room.roomUrl ? (
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded-md border bg-muted px-3 py-2 text-xs">
                {room.roomUrl}
              </code>
              <CopyButton value={room.roomUrl} />
              <a
                href={room.roomUrl}
                target="_blank"
                rel="noreferrer"
                className="rounded-md bg-indigo-600 px-3 py-2 text-xs font-medium text-white hover:bg-indigo-700"
              >
                <Copy className="inline mr-1 h-3 w-3" /> Open
              </a>
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              No room URL yet. The link is generated when the session starts.
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3 sm:grid-cols-2 text-sm">
          <Row label="Type">{room.sessionType.replace("_", " ")}</Row>
          <Row label="Duration">{room.durationMinutes} min</Row>
          <Row label="Consent tracked">
            {room.consentTracked ? "Yes" : "No"}
          </Row>
          <Row label="Created">{formatDateTime(room.createdAt)}</Row>
          {room.notes && (
            <div className="sm:col-span-2">
              <div className="text-xs text-muted-foreground mb-1">Notes</div>
              <p className="text-sm whitespace-pre-wrap rounded-md border bg-muted/30 p-2">
                {room.notes}
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex justify-between gap-2 py-1 border-b last:border-0 capitalize">
      <span className="text-muted-foreground capitalize">{label}</span>
      <span>{children}</span>
    </div>
  );
}
