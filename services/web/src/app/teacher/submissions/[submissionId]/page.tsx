"use client";

import { CodeEditor } from "@/components/code-editor";
import { Button } from "@/components/ui/buttons/button";
import { Input, Select, Textarea } from "@/components/ui/input";
import { ActionLink, Badge, Card, EmptyState, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { submissionReviewSchema } from "@lerniex/schemas";
import { ArrowLeft, CheckCircle2, FileCode2, LoaderCircle } from "lucide-react";
import { useParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";

type SubmissionDetail = {
  id: string;
  problemId: string;
  problemTitle?: string | null;
  studentUsername?: string | null;
  language: string;
  code: string;
  status: "queued" | "running" | "passed" | "failed" | "error";
  score?: number | null;
  feedback?: string | null;
};

export default function TeacherSubmissionDetailPage() {
  const params = useParams<{ submissionId: string }>();
  const submissionId = params?.submissionId || "";
  const [item, setItem] = useState<SubmissionDetail | null>(null);
  const [status, setStatus] = useState<"passed" | "failed" | "queued" | "running" | "error">("passed");
  const [score, setScore] = useState("100");
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    httpClient
      .get<{ data: SubmissionDetail }>(`/api/practical/submissions/${submissionId}`)
      .then(({ data }) => {
        if (!active) return;
        setItem(data);
        setStatus(data.status || "passed");
        setScore(typeof data.score === "number" ? String(data.score) : "");
        setFeedback(data.feedback || "");
        setError(null);
      })
      .catch((cause) => {
        if (!active) return;
        setItem(null);
        setError(cause instanceof Error ? cause.message : "Could not load submission.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [submissionId]);

  const handleSaveReview = async (e: FormEvent) => {
    e.preventDefault();
    const numericScore = score.trim() === "" ? null : Number(score);
    const parsed = submissionReviewSchema.safeParse({
      status,
      score: numericScore,
      feedback: feedback.trim() || null,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Please check score and feedback fields.");
      return;
    }

    setSaving(true);
    try {
      const { data } = await httpClient.patch<{ data: SubmissionDetail }>(
        `/api/practical/submissions/${submissionId}`,
        parsed.data,
      );
      setItem((prev) => (prev ? { ...prev, ...data } : prev));
      toast.success("Review saved!");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not save review.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <ActionLink href="/teacher/submissions" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to submissions
      </ActionLink>

      <PageHeader
        eyebrow="Teacher · Submission Review"
        title={item?.problemTitle || `Submission #${submissionId.slice(0, 12)}`}
        description={
          item?.studentUsername
            ? `Review submitted code from @${item.studentUsername} and record instructor feedback.`
            : "Review submitted code and record instructor feedback."
        }
      />

      {error ? <Notice tone="error">{error}</Notice> : null}

      {loading ? (
        <LoadingState label="Loading submission code…" />
      ) : !item ? (
        <EmptyState
          icon={FileCode2}
          title="Submission not found"
          description="You may not have access to this submission or it does not exist."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="space-y-3 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="primary" className="uppercase">
                {item.language}
              </Badge>
              <Badge tone={item.status === "passed" ? "success" : "warning"}>
                {item.status}
              </Badge>
            </div>
            <CodeEditor
              value={item.code}
              onChange={() => {}}
              readOnly
              language={item.language === "javascript" ? "javascript" : "typescript"}
              height="280px"
            />
          </Card>

          <Card className="lg:col-span-5">
            <form onSubmit={handleSaveReview} className="space-y-4">
              <h2 className="text-base font-semibold">Instructor Review</h2>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label htmlFor="sub-status" className="text-sm font-medium">
                    Status
                  </label>
                  <Select
                    id="sub-status"
                    value={status}
                    onChange={(e) => setStatus(e.target.value as typeof status)}
                  >
                    <option value="passed">Passed</option>
                    <option value="failed">Failed</option>
                    <option value="error">Error</option>
                    <option value="queued">Queued</option>
                  </Select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sub-score" className="text-sm font-medium">
                    Score (0–100)
                  </label>
                  <Input
                    id="sub-score"
                    type="number"
                    min={0}
                    max={100}
                    value={score}
                    onChange={(e) => setScore(e.target.value)}
                    placeholder="100"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="sub-feedback" className="text-sm font-medium">
                  Feedback
                </label>
                <Textarea
                  id="sub-feedback"
                  value={feedback}
                  onChange={(e) => setFeedback(e.target.value)}
                  placeholder="Write constructive feedback for the student…"
                  rows={5}
                />
              </div>

              <Button variant="primary" className="w-full" type="submit" disabled={saving}>
                {saving ? (
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="h-4 w-4" />
                )}
                <span>{saving ? "Saving…" : "Save evaluation"}</span>
              </Button>
            </form>
          </Card>
        </div>
      )}
    </div>
  );
}
