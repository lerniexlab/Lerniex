"use client";

import { ActionLink, Badge, Card, EmptyState, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { Code2 } from "lucide-react";
import { useEffect, useState } from "react";

type AdminProblemRow = {
  id: string;
  title: string;
  description: string;
  type: string;
  difficulty: string;
};

export default function AdminProblemsPage() {
  const [problems, setProblems] = useState<AdminProblemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    httpClient
      .get<{ data: AdminProblemRow[] }>("/api/practical/problems")
      .then(({ data }) => {
        if (active) {
          setProblems(Array.isArray(data) ? data : []);
          setError(null);
        }
      })
      .catch((cause) => {
        if (active) {
          setProblems([]);
          setError(cause instanceof Error ? cause.message : "Could not load problem bank.");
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
        eyebrow="Admin · Problems"
        title="Problem bank oversight"
        description="Audit coding challenges, difficulty tags, and sandbox readiness."
        actions={
          <ActionLink href="/problems" variant="framed" size="sm">
            Public Bank
          </ActionLink>
        }
      />

      {error ? <Notice tone="error">{error}</Notice> : null}

      {loading ? (
        <LoadingState label="Loading problem bank…" />
      ) : problems.length === 0 ? (
        <EmptyState
          icon={Code2}
          title="No coding problems found"
          description="Practical coding problems authored by instructors will appear here."
        />
      ) : (
        <div className="space-y-3">
          {problems.map((p) => (
            <Card key={p.id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{p.title}</span>
                  <Badge tone="primary" className="capitalize">
                    {p.difficulty}
                  </Badge>
                  <Badge tone="neutral" className="capitalize">
                    {p.type.replace("_", " ")}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{p.description}</p>
              </div>
              <ActionLink href={`/problems/${p.id}`} variant="framed" size="sm">
                Open
              </ActionLink>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
