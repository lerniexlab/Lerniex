"use client";

import { ActionLink, Badge, Card, EmptyState, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { FileCode2 } from "lucide-react";
import { useEffect, useState } from "react";

type TeacherSubmissionRow = {
  id: string;
  problemId: string;
  problemTitle?: string | null;
  studentUsername?: string | null;
  language: string;
  status: string;
  score?: number | null;
};

export default function TeacherSubmissionsPage() {
  const [submissions, setSubmissions] = useState<TeacherSubmissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    httpClient
      .get<{ data: TeacherSubmissionRow[] }>("/api/practical/teacher/submissions")
      .then(({ data }) => {
        if (active) {
          setSubmissions(Array.isArray(data) ? data : []);
          setError(null);
        }
      })
      .catch((cause) => {
        if (active) {
          setSubmissions([]);
          setError(cause instanceof Error ? cause.message : "Could not load submissions.");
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
        eyebrow="Teacher · Submissions"
        title="Student submissions"
        description="Inspect learner code solutions and automated test outcomes."
      />

      {error ? <Notice tone="error">{error}</Notice> : null}

      {loading ? (
        <LoadingState label="Loading student submissions…" />
      ) : submissions.length === 0 ? (
        <EmptyState
          icon={FileCode2}
          title="No student submissions yet"
          description="Submissions to your authored problems will appear here for review."
        />
      ) : (
        <div className="space-y-3">
          {submissions.map((sub) => (
            <Card key={sub.id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">
                    @{sub.studentUsername || "student"}
                  </span>
                  <Badge tone={sub.status === "passed" ? "success" : "warning"}>
                    {sub.status.replace("_", " ")}
                  </Badge>
                  <Badge tone="neutral" className="uppercase">
                    {sub.language}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">
                  {sub.problemTitle || `Problem ${sub.problemId.slice(0, 8)}`}
                </p>
              </div>
              <ActionLink href={`/teacher/submissions/${sub.id}`} variant="framed" size="sm">
                Review submission
              </ActionLink>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
