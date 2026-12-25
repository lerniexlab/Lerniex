"use client";

import { CodeEditor } from "@/components/code-editor";
import { ActionLink, Badge, Card, EmptyState, LoadingState, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { ArrowLeft, FileCode2 } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type SubmissionItem = {
  submissionId?: string;
  id?: string;
  problemId?: string;
  problemTitle?: string;
  language?: string;
  status?: string;
  score?: number | null;
  feedback?: string | null;
  code?: string;
  createdAt?: string;
};

export default function StudentSubmissionDetailPage() {
  const params = useParams<{ submissionId: string }>();
  const submissionId = params?.submissionId || "";
  const [item, setItem] = useState<SubmissionItem | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    httpClient
      .get<{ data: SubmissionItem }>(`/api/practical/submissions/${submissionId}`)
      .then(({ data }) => {
        if (active) setItem(data ?? null);
      })
      .catch(() => {
        if (active) setItem(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [submissionId]);

  return (
    <div className="space-y-6">
      <ActionLink href="/student/submissions" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to submissions
      </ActionLink>

      <PageHeader
        eyebrow="Submission detail"
        title={item?.problemTitle || `Submission #${submissionId.slice(0, 12)}`}
        description="Read-only snapshot of your submitted code and evaluation state."
      />

      {loading ? (
        <LoadingState label="Loading submission details…" />
      ) : !item ? (
        <EmptyState
          icon={FileCode2}
          title="Submission unavailable"
          description="Sign in as the submission author or verify this submission ID."
        />
      ) : (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="primary">{item.language || "typescript"}</Badge>
            <Badge tone={item.status === "passed" ? "success" : "neutral"}>
              {item.status || "submitted"}
            </Badge>
            {typeof item.score === "number" ? (
              <Badge tone="neutral">Score: {item.score}%</Badge>
            ) : null}
          </div>

          {item.feedback ? (
            <p className="rounded-lg border border-border bg-muted/40 p-3 text-sm text-foreground/90">
              {item.feedback}
            </p>
          ) : null}

          <CodeEditor
            value={item.code || "// No source code recorded for this submission."}
            onChange={() => {}}
            readOnly
            language={item.language === "javascript" ? "javascript" : "typescript"}
            height="320px"
          />
        </Card>
      )}
    </div>
  );
}
