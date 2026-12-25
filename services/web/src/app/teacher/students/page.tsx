"use client";

import { Input } from "@/components/ui/input";
import { ActionLink, Badge, Card, EmptyState, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { Search, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type TeacherStudentRow = {
  enrollmentId: string;
  userId: string;
  username: string;
  displayName?: string | null;
  courseId: string;
  courseTitle: string;
  status: string;
  enrolledAt?: string;
};

export default function TeacherStudentsPage() {
  const [students, setStudents] = useState<TeacherStudentRow[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    httpClient
      .get<{ data: TeacherStudentRow[] }>("/api/learning/teacher/students")
      .then(({ data }) => {
        if (active) {
          setStudents(Array.isArray(data) ? data : []);
          setError(null);
        }
      })
      .catch((cause) => {
        if (active) {
          setStudents([]);
          setError(cause instanceof Error ? cause.message : "Could not load enrolled learners.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? students.filter((s) =>
          `${s.displayName ?? ""} ${s.username} ${s.courseTitle}`.toLowerCase().includes(q),
        )
      : students;
  }, [students, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Teacher · Students"
        title="Enrolled learners"
        description="Monitor learner enrollments across your courses and cohorts."
      />

      {error ? <Notice tone="error">{error}</Notice> : null}

      <div className="max-w-sm">
        <label htmlFor="t-stu-search" className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="t-stu-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search learners…"
            className="pl-9"
          />
        </label>
      </div>

      {loading ? (
        <LoadingState label="Loading enrolled students…" />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No enrolled learners found"
          description={
            query.trim()
              ? "Try a different name, handle, or course search."
              : "Students enrolling in your courses will appear here."
          }
        />
      ) : (
        <div className="space-y-3">
          {visible.map((s) => (
            <Card key={s.enrollmentId} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <p className="text-sm font-semibold">
                  {s.displayName || s.username}{" "}
                  <span className="text-muted-foreground">@{s.username}</span>
                </p>
                <p className="mt-1 text-xs text-muted-foreground">{s.courseTitle}</p>
              </div>
              <div className="flex items-center gap-3">
                <Badge tone="primary" className="capitalize">
                  {s.status}
                </Badge>
                <ActionLink href={`/profile/${s.username}`} variant="framed" size="sm">
                  Profile
                </ActionLink>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
