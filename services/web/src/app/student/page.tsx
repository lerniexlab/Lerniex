"use client";

import { useAuth } from "@/Providers/auth-provider";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Badge, Card, EmptyState, LoadingState } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import {
  ArrowRight,
  ArrowUpRight,
  Award,
  BookOpen,
  CheckCircle2,
  Code2,
  FileCode2,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type Enrollment = {
  courseId: string;
  title?: string;
  slug?: string;
  status?: string;
  enrolledAt?: string;
};

type Submission = {
  submissionId?: string;
  id?: string;
  problemId?: string;
  problemTitle?: string;
  language?: string;
  status?: string;
  createdAt?: string;
};

type ProblemItem = {
  id: string;
  title: string;
  difficulty: string;
  type?: string;
};

type ProgressItem = {
  lessonId: string;
  status: string;
  progressPercent: number;
};

export default function StudentDashboardPage() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [problems, setProblems] = useState<ProblemItem[]>([]);
  const [completedLessons, setCompletedLessons] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      httpClient.get<{ data: Enrollment[] }>("/api/learning/enrollments"),
      httpClient.get<{ data: Submission[] }>("/api/practical/submissions"),
      httpClient.get<{ data: ProblemItem[] }>("/api/practical/problems"),
      httpClient.get<{ data: ProgressItem[] }>("/api/learning/progress"),
    ])
      .then(([enrRes, subRes, probRes, progRes]) => {
        if (!active) return;
        setEnrollments(
          enrRes.status === "fulfilled" && Array.isArray(enrRes.value.data)
            ? enrRes.value.data
            : [],
        );
        setSubmissions(
          subRes.status === "fulfilled" && Array.isArray(subRes.value.data)
            ? subRes.value.data
            : [],
        );
        setProblems(
          probRes.status === "fulfilled" && Array.isArray(probRes.value.data)
            ? probRes.value.data
            : [],
        );
        if (progRes.status === "fulfilled" && Array.isArray(progRes.value.data)) {
          setCompletedLessons(
            progRes.value.data.filter(
              (row) => row.status === "completed" || row.progressPercent >= 100,
            ).length,
          );
        } else {
          setCompletedLessons(0);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const metrics = [
    {
      label: "Enrolled Courses",
      value: enrollments.length,
      hint: "Active this term",
      href: "/student/courses",
      icon: BookOpen,
      isLoading: loading,
    },
    {
      label: "Submissions",
      value: submissions.length,
      hint: "Challenge submissions",
      href: "/student/submissions",
      icon: FileCode2,
      isLoading: loading,
    },
    {
      label: "Completed Lessons",
      value: completedLessons,
      hint: "Verified milestones",
      href: "/student/progress",
      icon: CheckCircle2,
      isLoading: loading,
    },
    {
      label: "Coding Challenges",
      value: problems.length,
      hint: "Bug fixes & code labs",
      href: "/student/practice",
      icon: Award,
      isLoading: loading,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Compact Dashboard Header */}
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <Chip size="sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Student Hub</span>
          </Chip>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Welcome back{user?.displayName ? `, ${user.displayName}` : ""}
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Resume active courses, solve coding and bug challenges, and track your submissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <LinkButton
            href="/student/practice"
            variant="primary"
            className="!min-h-9 gap-2 px-4 py-2 text-xs sm:text-sm"
          >
            <Terminal className="h-4 w-4" />
            <span>Coding Challenges</span>
          </LinkButton>
          <LinkButton
            href="/courses"
            variant="secondary"
            className="!min-h-9 gap-1.5 px-4 py-2 text-xs sm:text-sm"
          >
            <span>Browse Catalog</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </LinkButton>
        </div>
      </div>

      {/* Interactive Metrics Grid */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        {metrics.map((metric) => {
          const Icon = metric.icon;
          return (
            <Link
              key={metric.label}
              href={metric.href}
              className="group relative flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md sm:p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-muted-foreground sm:text-[13px]">
                  {metric.label}
                </span>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-white">
                  <Icon className="h-4 w-4" />
                </span>
              </div>

              <div>
                {metric.isLoading ? (
                  <div className="h-8 w-14 animate-pulse rounded-md bg-muted" />
                ) : (
                  <p className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground sm:text-3xl">
                    {metric.value}
                  </p>
                )}
                <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                  <span className="truncate">{metric.hint}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary group-hover:opacity-100" />
                </div>
              </div>
            </Link>
          );
        })}
      </div>

      {loading ? (
        <LoadingState label="Loading your learning overview…" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Enrolled Courses */}
          <Card className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold sm:text-lg">My Courses</h2>
              <Link
                href="/student/courses"
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <span>View all</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>

            {enrollments.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No enrolled courses yet"
                description="Enroll in a published course from the catalog to track lesson progress here."
                action={
                  <LinkButton
                    href="/courses"
                    variant="primary"
                    className="!min-h-9 px-4 py-1.5 text-xs"
                  >
                    Explore courses
                  </LinkButton>
                }
              />
            ) : (
              <div className="space-y-3">
                {enrollments.slice(0, 4).map((enr) => (
                  <div
                    key={enr.courseId}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background/40 p-4 transition-colors hover:border-primary/35 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {enr.title || `Course ${enr.courseId.slice(0, 8)}`}
                      </p>
                      <div className="mt-1.5 flex items-center gap-2">
                        <Chip size="sm" tone="primary">
                          {enr.status || "Active"}
                        </Chip>
                      </div>
                    </div>
                    <LinkButton
                      href={`/student/courses/${enr.courseId}`}
                      variant="secondary"
                      className="!min-h-8 shrink-0 gap-1.5 px-3.5 py-1.5 text-xs"
                    >
                      <span>Resume</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </LinkButton>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {/* Recommended Challenges & Recent Submissions */}
          <div className="space-y-6 lg:col-span-5">
            <Card className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold sm:text-lg">Quick Practice</h2>
                <Link
                  href="/student/practice"
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <span>Open hub</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="space-y-3">
                {problems.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No published challenges available yet.
                  </p>
                ) : (
                  problems.slice(0, 2).map((prob) => (
                    <div
                      key={prob.id}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/40 p-3.5 transition-colors hover:border-primary/35"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{prob.title}</p>
                        <div className="mt-1.5 flex items-center gap-2">
                          <Chip size="sm" tone="primary">
                            {prob.difficulty}
                          </Chip>
                          <span className="font-mono text-[11px] uppercase text-muted-foreground">
                            {prob.type || "coding"}
                          </span>
                        </div>
                      </div>
                      <LinkButton
                        href={`/student/problems/${prob.id}`}
                        variant="primary"
                        className="!min-h-8 shrink-0 gap-1.5 px-3 py-1.5 text-xs"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        <span>Solve</span>
                      </LinkButton>
                    </div>
                  ))
                )}
              </div>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-base font-semibold">Recent Submissions</h2>
                <Link
                  href="/student/submissions"
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
                >
                  <span>History</span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
              {submissions.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No submissions recorded yet. Solve a problem to see evaluation status here.
                </p>
              ) : (
                <div className="space-y-2">
                  {submissions.slice(0, 3).map((sub, i) => (
                    <div
                      key={sub.submissionId || sub.id || i}
                      className="flex items-center justify-between rounded-lg border border-border bg-background/40 px-3 py-2 text-xs"
                    >
                      <span className="font-mono font-medium uppercase text-foreground/90">
                        {sub.language || "code"}
                      </span>
                      <Badge tone="success">{sub.status || "submitted"}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
