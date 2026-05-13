import { Database } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { api, ApiError } from "@/lib/api";
import { formatNumber, formatPercent } from "@/lib/utils";
import type { CacheStats } from "@/lib/types";
import { CacheActions } from "./cache-actions";

async function loadStats(): Promise<CacheStats | null> {
  try {
    return await api.get<CacheStats>("/cache/stats");
  } catch (error) {
    if (error instanceof ApiError) {
      console.error("cache fetch failed", error.status, error.body);
    }
    return null;
  }
}

export default async function CachePage() {
  const stats = await loadStats();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Cache"
        description="Platform cache statistics and management."
        action={<CacheActions />}
      />

      {!stats ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            Cache stats unavailable.
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-4">
            <Stat title="Entries" value={formatNumber(stats.size)} />
            <div className="rounded-lg border bg-card p-4">
              <div className="text-sm text-muted-foreground">Hit rate</div>
              <div className="mt-1 text-2xl font-bold">
                {formatPercent(stats.hitRate)}
              </div>
              <Progress value={stats.hitRate * 100} className="mt-2" />
            </div>
            <Stat title="Evictions" value={formatNumber(stats.evictions)} />
            <Stat
              title="Uptime"
              value={`${Math.floor(stats.uptimeSeconds / 3600)}h`}
            />
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Database className="h-4 w-4 text-indigo-600" />
                Keys by prefix
              </CardTitle>
            </CardHeader>
            <CardContent>
              {stats.keysByPrefix.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No cache entries.
                </p>
              ) : (
                <ul className="divide-y">
                  {stats.keysByPrefix.map((row) => (
                    <li
                      key={row.prefix}
                      className="flex items-center justify-between py-2 text-sm"
                    >
                      <code className="font-mono text-xs">{row.prefix}</code>
                      <span className="font-medium">
                        {formatNumber(row.count)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}

function Stat({ title, value }: { title: string; value: string }) {
  return (
    <div className="rounded-lg border bg-card p-4">
      <div className="text-sm text-muted-foreground">{title}</div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
    </div>
  );
}
