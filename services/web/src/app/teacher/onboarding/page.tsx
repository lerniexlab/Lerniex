"use client";

import { Button } from "@/components/ui/buttons/button";
import { Input, Textarea } from "@/components/ui/input";
import { Badge, Card, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { applicationBodySchema } from "@lerniex/schemas";
import { LoaderCircle, Send, UserCheck } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";

type TeacherApplication = {
  applicationId?: string;
  reason?: string;
  experience?: string;
  portfolioUrl?: string | null;
  status?: "pending" | "approved" | "rejected";
  createdAt?: string;
};

export default function TeacherOnboardingPage() {
  const [application, setApplication] = useState<TeacherApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [reason, setReason] = useState("");
  const [experience, setExperience] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    httpClient
      .get<{ data: TeacherApplication }>("/api/practical/teacher-applications/me")
      .then(({ data }) => {
        if (data) setApplication(data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = applicationBodySchema.safeParse({
      reason: reason.trim(),
      experience: experience.trim(),
      ...(portfolioUrl.trim() ? { portfolioUrl: portfolioUrl.trim() } : {}),
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Please complete required application fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await httpClient.post<{ data: TeacherApplication }>(
        "/api/practical/teacher-applications",
        parsed.data,
      );
      setApplication(res.data || { ...parsed.data, status: "pending" });
      toast.success("Instructor application submitted!");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not submit application.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Teacher · Onboarding"
        title="Apply to teach on Lerniex"
        description="Submit your teaching background and portfolio to unlock full instructor publishing."
      />

      {loading ? (
        <LoadingState label="Checking application status…" />
      ) : application ? (
        <Card className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <UserCheck className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-semibold">Application on File</h2>
            </div>
            <Badge
              tone={
                application.status === "approved"
                  ? "success"
                  : application.status === "rejected"
                    ? "danger"
                    : "warning"
              }
              className="capitalize"
            >
              {application.status || "pending"}
            </Badge>
          </div>
          {application.reason ? (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Motivation
              </p>
              <p className="mt-1 text-sm">{application.reason}</p>
            </div>
          ) : null}
          {application.experience ? (
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                Experience
              </p>
              <p className="mt-1 text-sm">{application.experience}</p>
            </div>
          ) : null}
        </Card>
      ) : (
        <Card>
          <Notice className="mb-5">
            Applications are reviewed by Lerniex admins under Admin → Teacher Applications.
          </Notice>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="onb-reason" className="text-sm font-medium">
                Why do you want to teach on Lerniex?
              </label>
              <Textarea
                id="onb-reason"
                required
                placeholder="Describe the courses or labs you plan to publish…"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="onb-exp" className="text-sm font-medium">
                Engineering & teaching experience
              </label>
              <Textarea
                id="onb-exp"
                required
                placeholder="Summarize relevant production systems, mentoring, or workshops…"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="onb-url" className="text-sm font-medium">
                Portfolio / GitHub URL (optional)
              </label>
              <Input
                id="onb-url"
                type="url"
                placeholder="https://github.com/username"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
              />
            </div>

            <Button variant="primary" type="submit" disabled={submitting}>
              {submitting ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Submitting…
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" />
                  Submit application
                </>
              )}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}
