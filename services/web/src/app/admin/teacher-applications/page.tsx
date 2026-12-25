"use client";

import { Button } from "@/components/ui/buttons/button";
import { Input } from "@/components/ui/input";
import { ActionLink, Badge, Card, EmptyState, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { Check, UserCheck, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

type TeacherApplicationRow = {
  id: string;
  userId: string;
  reason: string;
  experience: string;
  portfolioUrl?: string | null;
  status: "pending" | "approved" | "rejected";
  reviewNote?: string | null;
  applicantUsername?: string | null;
  applicantEmail?: string | null;
  applicantDisplayName?: string | null;
};

export default function AdminTeacherApplicationsPage() {
  const [applicationIdInput, setApplicationIdInput] = useState("");
  const [apps, setApps] = useState<TeacherApplicationRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadApps = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await httpClient.get<{ data: TeacherApplicationRow[] }>(
        "/api/practical/teacher-applications",
      );
      setApps(Array.isArray(data) ? data : []);
      setError(null);
    } catch (cause) {
      setApps([]);
      setError(cause instanceof Error ? cause.message : "Could not load teacher applications.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadApps();
  }, [loadApps]);

  const review = async (id: string, approve: boolean) => {
    try {
      await httpClient.post(
        `/api/practical/teacher-applications/${id}/${approve ? "approve" : "reject"}`,
        {},
      );
      setApps((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status: approve ? "approved" : "rejected" } : a)),
      );
      toast.success(approve ? "Application approved!" : "Application rejected.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not process review decision.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Applications"
        title="Teacher applications"
        description="Review candidate backgrounds and approve or reject instructor access."
      />

      {error ? <Notice tone="error">{error}</Notice> : null}

      <Card className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Input
          placeholder="Paste application UUID to review…"
          value={applicationIdInput}
          onChange={(e) => setApplicationIdInput(e.target.value)}
          className="sm:max-w-md"
        />
        <div className="flex gap-2">
          <Button
            variant="primary"
            className="!min-h-8 px-3 py-1.5 text-xs"
            disabled={!applicationIdInput.trim()}
            onClick={() => review(applicationIdInput.trim(), true)}
          >
            <Check className="h-4 w-4" />
            Approve
          </Button>
          <Button
            variant="framed"
            className="!min-h-8 border-red-500/40 bg-red-500/10 px-3 py-1.5 text-xs text-red-600 shadow-none hover:border-red-500/60 hover:bg-red-500/20 hover:shadow-none dark:text-red-300"
            disabled={!applicationIdInput.trim()}
            onClick={() => review(applicationIdInput.trim(), false)}
          >
            <X className="h-4 w-4" />
            Reject
          </Button>
        </div>
      </Card>

      {loading ? (
        <LoadingState label="Loading instructor applications…" />
      ) : apps.length === 0 ? (
        <EmptyState
          icon={UserCheck}
          title="No teacher applications submitted"
          description="Pending and reviewed instructor applications from candidates will appear here."
        />
      ) : (
        <div className="space-y-3">
          {apps.map((app) => (
            <Card key={app.id} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <UserCheck className="h-4 w-4 text-primary" />
                  <span className="text-sm font-semibold">
                    {app.applicantDisplayName || `@${app.applicantUsername || "candidate"}`}
                  </span>
                  <Badge
                    tone={
                      app.status === "approved"
                        ? "success"
                        : app.status === "rejected"
                          ? "danger"
                          : "warning"
                    }
                    className="capitalize"
                  >
                    {app.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground">{app.experience}</p>
              </div>
              <ActionLink href={`/admin/teacher-applications/${app.id}`} variant="framed" size="sm">
                Inspect
              </ActionLink>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
