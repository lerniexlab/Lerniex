"use client";

import {
  ProblemEditForm,
  type TeacherProblemRow,
} from "@/components/teacher-problem-studio";
import { ActionLink, Card, EmptyState, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { ArrowLeft, Code2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";

export default function TeacherEditProblemPage() {
  const params = useParams<{ problemId: string }>();
  const router = useRouter();
  const problemId = params?.problemId || "";

  const [problem, setProblem] = useState<TeacherProblemRow | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    httpClient
      .get<{ data: TeacherProblemRow }>(`/api/practical/problems/${problemId}`)
      .then(({ data }) => {
        if (!active) return;
        setProblem(data ?? null);
        setError(null);
      })
      .catch((cause) => {
        if (!active) return;
        setProblem(null);
        setError(cause instanceof Error ? cause.message : "Could not load problem.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [problemId]);

  return (
    <div className="space-y-6">
      <ActionLink href="/teacher/problems" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to problems
      </ActionLink>

      <PageHeader
        eyebrow="Teacher · Edit Problem"
        title={problem?.title || "Edit challenge"}
        description="Refine prompt instructions, acceptance checks, difficulty, and starter code."
      />

      {error ? <Notice tone="error">{error}</Notice> : null}

      {loading ? (
        <LoadingState label="Loading problem workspace…" />
      ) : !problem ? (
        <EmptyState
          icon={Code2}
          title="Problem unavailable"
          description="This problem could not be found or you do not have permission to edit it."
        />
      ) : (
        <Card>
          <ProblemEditForm
            problem={problem}
            cancelHref="/teacher/problems"
            onUpdated={() => router.push("/teacher/problems")}
          />
        </Card>
      )}
    </div>
  );
}
