"use client";

import { Card, EmptyState, LoadingState, Notice, PageHeader, StatCard } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { BarChart3, BookOpen, CheckCircle2, Users } from "lucide-react";
import { useEffect, useState } from "react";

type AnalyticsResponse = {
  activeLearners: number;
  avgCompletion: number;
  sandboxPassRate: number;
  totalSubmissions: number;
  courses: Array<{
    courseId: string;
    title: string;
    activeLearners: number;
    totalLessons: number;
    completion: number;
  }>;
};

export default function TeacherAnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    httpClient
      .get<{ data: AnalyticsResponse }>("/api/learning/teacher/analytics")
      .then(({ data }) => {
        if (active) {
          setAnalytics(data ?? null);
          setError(null);
        }
      })
      .catch((cause) => {
        if (active) {
          setAnalytics(null);
          setError(cause instanceof Error ? cause.message : "Could not load analytics.");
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
        eyebrow="Teacher · Analytics"
        title="Engagement & completion insights"
        description="Track course completion rates, active learners, and sandbox pass trends."
      />

      {error ? <Notice tone="error">{error}</Notice> : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Active Learners"
          value={loading ? "…" : (analytics?.activeLearners ?? 0)}
          icon={Users}
        />
        <StatCard
          label="Avg Completion"
          value={loading ? "…" : `${analytics?.avgCompletion ?? 0}%`}
          icon={BookOpen}
        />
        <StatCard
          label="Sandbox Pass Rate"
          value={loading ? "…" : `${analytics?.sandboxPassRate ?? 0}%`}
          hint={
            analytics ? `${analytics.totalSubmissions} evaluated submissions` : undefined
          }
          icon={CheckCircle2}
        />
      </div>

      {loading ? (
        <LoadingState label="Calculating course analytics…" />
      ) : !analytics || analytics.courses.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="No course metrics yet"
          description="Publish courses and invite students to view real completion analytics."
        />
      ) : (
        <Card className="space-y-5">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <BarChart3 className="h-4 w-4 text-primary" />
            Course Performance
          </h2>
          <div className="space-y-4">
            {analytics.courses.map((m) => (
              <div key={m.courseId} className="space-y-1.5">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{m.title}</span>
                  <span className="text-xs text-muted-foreground">
                    {m.activeLearners} learners · {m.completion}%
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${m.completion}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
