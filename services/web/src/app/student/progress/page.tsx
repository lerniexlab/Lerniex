"use client";

import { Chip } from "@/components/ui/chip";
import { Card, EmptyState, LoadingState, PageHeader, StatCard } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { Activity, BookOpen, CheckCircle2, FileCode2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type EnrollmentRow = {
  courseId: string;
  title?: string;
};

type ProgressRow = {
  id: string;
  lessonId: string;
  status: string;
  progressPercent: number;
  lessonTitle?: string | null;
  courseId?: string | null;
  courseTitle?: string | null;
};

type SubmissionRow = {
  id: string;
  status: string;
};

export default function StudentProgressPage() {
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [progressRows, setProgressRows] = useState<ProgressRow[]>([]);
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      httpClient.get<{ data: EnrollmentRow[] }>("/api/learning/enrollments"),
      httpClient.get<{ data: ProgressRow[] }>("/api/learning/progress"),
      httpClient.get<{ data: SubmissionRow[] }>("/api/practical/submissions"),
    ])
      .then(([enrRes, progRes, subRes]) => {
        if (!active) return;
        setEnrollments(
          enrRes.status === "fulfilled" && Array.isArray(enrRes.value.data)
            ? enrRes.value.data
            : [],
        );
        setProgressRows(
          progRes.status === "fulfilled" && Array.isArray(progRes.value.data)
            ? progRes.value.data
            : [],
        );
        setSubmissions(
          subRes.status === "fulfilled" && Array.isArray(subRes.value.data)
            ? subRes.value.data
            : [],
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    const completedCount = progressRows.filter(
      (row) => row.status === "completed" || row.progressPercent >= 100,
    ).length;
    const avgPct =
      progressRows.length > 0
        ? Math.round(
            progressRows.reduce((sum, row) => sum + Number(row.progressPercent || 0), 0) /
              progressRows.length,
          )
        : 0;
    const passedSubs = submissions.filter((s) => s.status === "passed").length;
    return { completedCount, avgPct, passedSubs };
  }, [progressRows, submissions]);

  const tracks = useMemo(() => {
    const map = new Map<
      string,
      { courseId: string; title: string; totalPercent: number; tracked: number; completed: number }
    >();

    for (const enr of enrollments) {
      map.set(enr.courseId, {
        courseId: enr.courseId,
        title: enr.title || `Course ${enr.courseId.slice(0, 8)}`,
        totalPercent: 0,
        tracked: 0,
        completed: 0,
      });
    }

    for (const row of progressRows) {
      const key = row.courseId || row.lessonId;
      const existing = map.get(key) ?? {
        courseId: key,
        title: row.courseTitle || row.lessonTitle || "Course Activity",
        totalPercent: 0,
        tracked: 0,
        completed: 0,
      };
      existing.tracked += 1;
      existing.totalPercent += Number(row.progressPercent || 0);
      if (row.status === "completed" || row.progressPercent >= 100) {
        existing.completed += 1;
      }
      map.set(key, existing);
    }

    return Array.from(map.values()).map((item) => ({
      ...item,
      pct: item.tracked > 0 ? Math.round(item.totalPercent / item.tracked) : 0,
    }));
  }, [enrollments, progressRows]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student · Progress"
        title="Learning velocity & milestones"
        description="Track completion across active courses and verified coding submissions."
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard
          label="Average Progress"
          value={loading ? "…" : `${stats.avgPct}%`}
          hint="Across tracked lessons"
          href="/student/courses"
          icon={Activity}
        />
        <StatCard
          label="Lessons Finished"
          value={loading ? "…" : stats.completedCount}
          hint="Verified modules"
          href="/student/courses"
          icon={CheckCircle2}
        />
        <StatCard
          label="Passed Submissions"
          value={loading ? "…" : stats.passedSubs}
          hint={`${submissions.length} total submitted`}
          href="/student/submissions"
          icon={FileCode2}
        />
      </div>

      {loading ? (
        <LoadingState label="Loading learning progress…" />
      ) : tracks.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No progress recorded yet"
          description="Enroll in a course and mark lessons complete to build your progress breakdown."
        />
      ) : (
        <Card className="space-y-5">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <BookOpen className="h-4 w-4 text-primary" />
            Course Completion Breakdown
          </h2>
          <div className="space-y-4">
            {tracks.map((track) => (
              <div key={track.courseId} className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <span className="font-medium">{track.title}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">
                      {track.completed} / {Math.max(track.tracked, track.completed)} completed
                    </span>
                    <Chip size="sm" tone="primary">
                      {track.pct}%
                    </Chip>
                  </div>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-all"
                    style={{ width: `${track.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
