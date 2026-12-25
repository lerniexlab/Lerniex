"use client";

import { Card, LoadingState, Notice, PageHeader, StatCard } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { Activity, BookOpen, FileCode2, Users } from "lucide-react";
import { useEffect, useState } from "react";

type AdminDashboardData = {
  users: number;
  courses: number;
  submissions: number;
};

type SubmissionSummary = {
  id: string;
  problemTitle?: string | null;
  username?: string | null;
  language: string;
  status: string;
};

export default function AdminReportsPage() {
  const [dashboard, setDashboard] = useState<AdminDashboardData>({
    users: 0,
    courses: 0,
    submissions: 0,
  });
  const [submissions, setSubmissions] = useState<SubmissionSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      httpClient.get<{ data: AdminDashboardData }>("/api/admin/dashboard"),
      httpClient.get<{ data: SubmissionSummary[] }>("/api/admin/submissions"),
    ])
      .then(([dashRes, subRes]) => {
        if (!active) return;
        if (dashRes.status === "fulfilled" && dashRes.value.data) {
          setDashboard(dashRes.value.data);
        }
        if (subRes.status === "fulfilled" && Array.isArray(subRes.value.data)) {
          setSubmissions(subRes.value.data);
        }
        if (dashRes.status === "rejected" && subRes.status === "rejected") {
          setError(
            dashRes.reason instanceof Error
              ? dashRes.reason.message
              : "Could not load platform reports.",
          );
        } else {
          setError(null);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Reports"
        title="System & execution reports"
        description="Operational metrics across users, published courses, and code submissions."
      />

      {error ? <Notice tone="error">{error}</Notice> : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Recorded Submissions"
          value={loading ? "…" : Math.max(dashboard.submissions, submissions.length)}
          icon={FileCode2}
        />
        <StatCard label="Registered Users" value={loading ? "…" : dashboard.users} icon={Users} />
        <StatCard
          label="Catalog Courses"
          value={loading ? "…" : dashboard.courses}
          icon={BookOpen}
        />
      </div>

      {loading ? (
        <LoadingState label="Loading submission telemetry…" />
      ) : (
        <Card className="space-y-3">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <Activity className="h-4 w-4 text-primary" />
            Recent Evaluation Activity
          </h2>
          {submissions.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No evaluated submissions recorded yet.
            </p>
          ) : (
            <div className="space-y-2">
              {submissions.slice(0, 8).map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between rounded-lg border border-border px-3 py-2 text-xs"
                >
                  <span className="truncate font-medium">
                    @{sub.username || "student"} · {sub.problemTitle || sub.id.slice(0, 8)}
                  </span>
                  <span className="font-mono uppercase text-muted-foreground">
                    {sub.language} · {sub.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
