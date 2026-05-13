"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import type { FhirPatient } from "@/lib/types";

export function FhirViewer() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [patient, setPatient] = useState<FhirPatient | null>(null);

  async function search() {
    if (!query.trim()) return;
    setLoading(true);
    setPatient(null);
    try {
      const res = await fetch(
        `/api/fhir/patient?q=${encodeURIComponent(query)}`,
      );
      if (!res.ok) {
        toast.error("Patient not found");
        return;
      }
      const data = (await res.json()) as FhirPatient;
      setPatient(data);
    } catch {
      toast.error("Search failed");
    } finally {
      setLoading(false);
    }
  }

  const formattedName = patient
    ? patient.name
        ?.map((n) =>
          [(n.given ?? []).join(" "), n.family].filter(Boolean).join(" "),
        )
        .join(" / ")
    : "";

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle>Lookup</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              search();
            }}
            className="flex items-end gap-2"
          >
            <div className="flex-1 space-y-1">
              <Label htmlFor="q">Patient ID or MRN</Label>
              <Input
                id="q"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="e.g. urn:uuid:abc-123 or MRN-001"
              />
            </div>
            <Button
              type="submit"
              disabled={loading || !query.trim()}
              className="bg-indigo-600 hover:bg-indigo-700"
            >
              <Search className="mr-2 h-4 w-4" />
              {loading ? "Searching…" : "Search"}
            </Button>
          </form>
        </CardContent>
      </Card>

      {patient && (
        <Card>
          <CardHeader>
            <CardTitle>{formattedName || `Patient ${patient.id}`}</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="summary">
              <TabsList>
                <TabsTrigger value="summary">Summary</TabsTrigger>
                <TabsTrigger value="raw">Raw JSON</TabsTrigger>
              </TabsList>
              <TabsContent value="summary" className="space-y-2 text-sm">
                <Row label="ID">{patient.id}</Row>
                <Row label="Active">{patient.active ? "Yes" : "No"}</Row>
                <Row label="Gender">{patient.gender ?? "—"}</Row>
                <Row label="Birth date">{patient.birthDate ?? "—"}</Row>
                {(patient.telecom ?? []).length > 0 && (
                  <div>
                    <div className="text-xs text-muted-foreground mb-1">
                      Telecom
                    </div>
                    <ul className="space-y-1">
                      {patient.telecom?.map((t, i) => (
                        <li key={i} className="text-sm">
                          <code className="text-xs bg-muted px-1 rounded">
                            {t.system}
                          </code>{" "}
                          {t.value}
                          {t.use && (
                            <span className="text-xs text-muted-foreground">
                              {" "}
                              ({t.use})
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {(patient.address ?? []).map((addr, i) => (
                  <div key={i}>
                    <div className="text-xs text-muted-foreground mb-1">
                      Address {i + 1}
                    </div>
                    <p className="text-sm">
                      {(addr.line ?? []).join(", ")}
                      <br />
                      {[addr.city, addr.state, addr.postalCode]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                ))}
              </TabsContent>
              <TabsContent value="raw">
                <pre className="max-h-[60vh] overflow-auto rounded-md border bg-muted p-3 text-xs">
                  {JSON.stringify(patient.raw ?? patient, null, 2)}
                </pre>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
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
