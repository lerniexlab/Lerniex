"use client";

import { Button } from "@/components/ui/buttons/button";
import { Textarea } from "@/components/ui/input";
import { ActionLink, Badge, Card, EmptyState, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { applicationReviewSchema } from "@lerniex/schemas";
import { ArrowLeft, Check, UserCheck, X } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type TeacherApplicationDetail = {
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

export default function AdminTeacherApplicationDetailPage() {
  const params = useParams<{ applicationId: string }>();
  const applicationId = params?.applicationId || "";
  const [app, setApp] = useState<TeacherApplicationDetail | null>(null);
  const [reviewNote, setReviewNote] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    httpClient
      .get<{ data: TeacherApplicationDetail }>(
        `/api/practical/teacher-applications/${applicationId}`,
      )
      .then(({ data }) => {
        if (!active) return;
        setApp(data ?? null);
        setReviewNote(data?.reviewNote || "");
        setError(null);
      })
      .catch((cause) => {
        if (!active) return;
        setApp(null);
        setError(cause instanceof Error ? cause.message : "Could not load application.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [applicationId]);

  const handleDecision = async (approve: boolean) => {
    const parsed = applicationReviewSchema.safeParse(
      reviewNote.trim() ? { note: reviewNote.trim() } : {},
    );
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Review note is too long.");
      return;
    }

    setSubmitting(true);
    try {
      await httpClient.post(
        `/api/practical/teacher-applications/${applicationId}/${approve ? "approve" : "reject"}`,
        parsed.data,
      );
      setApp((prev) =>
        prev
          ? {
              ...prev,
              status: approve ? "approved" : "rejected",
              reviewNote: parsed.data.note || prev.reviewNote,
            }
          : prev,
      );
      toast.success(approve ? "Instructor approved!" : "Application rejected.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <ActionLink href="/admin/teacher-applications" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to applications
      </ActionLink>

      <PageHeader
        eyebrow="Admin · Application Review"
        title={
          app?.applicantDisplayName ||
          (app?.applicantUsername ? `@${app.applicantUsername}` : `Application ${applicationId.slice(0, 12)}`)
        }
        description="Approve to grant teacher privileges or reject with review audit log."
        actions={
          app ? (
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
          ) : undefined
        }
      />

      {error ? <Notice tone="error">{error}</Notice> : null}

      {loading ? (
        <LoadingState label="Loading application details…" />
      ) : !app ? (
        <EmptyState
          icon={UserCheck}
          title="Application unavailable"
          description="Verify the application ID or sign in as an administrator."
        />
      ) : (
        <Card className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">Applicant</p>
              <p className="mt-1 text-sm font-semibold">
                @{app.applicantUsername || "candidate"} {app.applicantEmail ? `(${app.applicantEmail})` : ""}
              </p>
            </div>
            {app.portfolioUrl ? (
              <div>
                <p className="text-xs font-medium text-muted-foreground">Portfolio</p>
                <a
                  href={app.portfolioUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 block truncate text-sm text-primary underline"
                >
                  {app.portfolioUrl}
                </a>
              </div>
            ) : null}
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground">Teaching Reason</p>
            <p className="mt-1 text-sm text-foreground">{app.reason}</p>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground">Background &amp; Experience</p>
            <p className="mt-1 text-sm text-foreground">{app.experience}</p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="app-review-note" className="text-sm font-medium">
              Review note (optional)
            </label>
            <Textarea
              id="app-review-note"
              value={reviewNote}
              onChange={(e) => setReviewNote(e.target.value)}
              placeholder="Document why this application is approved or rejected…"
              rows={3}
            />
          </div>

          <div className="flex flex-wrap gap-3">
            <Button variant="primary" disabled={submitting} onClick={() => handleDecision(true)}>
              <Check className="h-4 w-4" />
              Approve application
            </Button>
            <Button
              variant="framed"
              disabled={submitting}
              className="border-red-500/40 bg-red-500/10 text-red-600 shadow-none hover:border-red-500/60 hover:bg-red-500/20 hover:shadow-none dark:text-red-300"
              onClick={() => handleDecision(false)}
            >
              <X className="h-4 w-4" />
              Reject application
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
