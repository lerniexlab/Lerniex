"use client";

import { Input } from "@/components/ui/input";
import { Badge, Card, EmptyState, LoadingState, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { ScrollText, Search } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type AuditLog = {
  id?: string;
  auditLogId?: string;
  action?: string;
  actorId?: string | null;
  actorUsername?: string | null;
  resourceType?: string | null;
  targetType?: string | null;
  createdAt?: string;
};

export default function AdminAuditLogsPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    httpClient
      .get<{ data: AuditLog[] }>("/api/admin/audit-logs")
      .then(({ data }) => {
        setLogs(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setLogs([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? logs.filter((l) => JSON.stringify(l).toLowerCase().includes(q))
      : logs;
  }, [logs, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Audit Logs"
        title="Security & activity trail"
        description="Chronological record of authentication, moderation, and role changes."
      />

      <div className="max-w-sm">
        <label htmlFor="audit-search" className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="audit-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter audit events…"
            className="pl-9"
          />
        </label>
      </div>

      {loading ? (
        <LoadingState label="Loading audit logs…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={ScrollText}
          title="No audit events found"
          description="Events will appear here as administrative and security actions occur."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((log, idx) => (
            <Card key={log.auditLogId || log.id || idx} className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <Badge tone="primary">{log.action || "EVENT"}</Badge>
                  <span className="text-sm font-medium">
                    {log.resourceType || log.targetType || "Platform"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  Actor: {log.actorUsername ? `@${log.actorUsername}` : log.actorId || "System"}
                </p>
              </div>
              <span className="text-xs text-muted-foreground">
                {log.createdAt ? new Date(log.createdAt).toLocaleString() : "Recorded"}
              </span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
