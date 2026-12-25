"use client";

import { useAuth } from "@/Providers/auth-provider";
import { Button } from "@/components/ui/buttons/button";
import { Badge, Card, EmptyState, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { LogOut, MonitorSmartphone, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type SessionRow = {
  id: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  createdAt?: string;
  expiresAt?: string;
};

export default function SessionsSettingsPage() {
  const { user, logout } = useAuth();
  const [sessions, setSessions] = useState<SessionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await httpClient.get<{ data: SessionRow[] }>("/api/auth/sessions");
      setSessions(Array.isArray(res.data) ? res.data : []);
    } catch (cause) {
      setSessions([]);
      setError(cause instanceof Error ? cause.message : "Could not load active sessions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSessions();
  }, [loadSessions]);

  const revokeOne = async (sessionId: string) => {
    try {
      await httpClient.delete(`/api/auth/sessions/${sessionId}`);
      setSessions((prev) => prev.filter((s) => s.id !== sessionId));
      toast.success("Session revoked.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not revoke session.");
    }
  };

  const revokeAll = async () => {
    try {
      await httpClient.post("/api/auth/logout-all");
      await logout();
      setSessions([]);
      toast.success("All sessions revoked.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not revoke all sessions.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings · Sessions"
        title="Active sessions & devices"
        description="Inspect and revoke active refresh sessions across browsers and devices."
        actions={
          <Button
            variant="framed"
            className="!min-h-8 border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs text-red-600 shadow-none hover:border-red-500/60 hover:bg-red-500/20 hover:shadow-none dark:text-red-300"
            onClick={revokeAll}
            disabled={!user}
          >
            <LogOut className="h-4 w-4" />
            Log out all devices
          </Button>
        }
      />

      {error ? <Notice>{error}</Notice> : null}

      {loading ? (
        <LoadingState label="Loading active sessions…" />
      ) : sessions.length === 0 ? (
        <EmptyState
          icon={MonitorSmartphone}
          title={user ? "No active sessions returned" : "Sign in to view sessions"}
          description="Once signed in, each device session appears here with one-click revocation."
        />
      ) : (
        <div className="space-y-3">
          {sessions.map((session) => (
            <Card
              key={session.id}
              className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <MonitorSmartphone className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold">
                    {session.userAgent || "Authenticated Browser Session"}
                  </span>
                  <Badge tone="success">Active</Badge>
                </div>
                <p className="text-xs text-muted-foreground">
                  ID: {session.id.slice(0, 8)}…{" "}
                  {session.ipAddress ? `· IP ${session.ipAddress}` : ""}{" "}
                  {session.createdAt
                    ? `· Created ${new Date(session.createdAt).toLocaleString()}`
                    : ""}
                </p>
              </div>
              <Button
                type="button"
                variant="secondary"
                className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
                onClick={() => revokeOne(session.id)}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Revoke
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
