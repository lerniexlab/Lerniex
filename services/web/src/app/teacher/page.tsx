"use client";

import { useAuth } from "@/Providers/auth-provider";
import { CourseCreateForm, StudioModal } from "@/components/teacher-course-studio";
import { ProblemCreateForm } from "@/components/teacher-problem-studio";
import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Card, EmptyState, LoadingState, StatCard } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import {
  ArrowRight,
  BookOpen,
  Code2,
  FilePlus2,
  Layers3,
  Plus,
  UserCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

type TeacherCourse = {
  id: string;
  title: string;
  status: "draft" | "published" | "archived";
  description?: string | null;
};

type TeacherLesson = {
  lessonId: string;
  title: string;
  courseTitle?: string;
};

type Application = {
  applicationId?: string;
  status?: string;
};

export default function TeacherDashboardPage() {
  const { user } = useAuth();
  const [courses, setCourses] = useState<TeacherCourse[]>([]);
  const [lessons, setLessons] = useState<TeacherLesson[]>([]);
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [createProblemOpen, setCreateProblemOpen] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      httpClient.get<{ data: TeacherCourse[] }>("/api/learning/teacher/courses"),
      httpClient.get<{ data: TeacherLesson[] }>("/api/learning/teacher/lessons"),
      httpClient.get<{ data: Application }>("/api/practical/teacher-applications/me"),
    ])
      .then(([cRes, lRes, appRes]) => {
        if (!active) return;
        setCourses(
          cRes.status === "fulfilled" && Array.isArray(cRes.value.data) ? cRes.value.data : [],
        );
        setLessons(
          lRes.status === "fulfilled" && Array.isArray(lRes.value.data) ? lRes.value.data : [],
        );
        if (appRes.status === "fulfilled" && appRes.value.data) {
          setApplication(appRes.value.data);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const publishedCount = courses.filter((c) => c.status === "published").length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <Chip size="sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Teacher Studio</span>
          </Chip>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Instructor workspace{user?.displayName ? ` · ${user.displayName}` : ""}
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Author courses, craft interactive lessons in the Block Editor, and manage practical
            challenges.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            type="button"
            variant="primary"
            className="!min-h-9 gap-2 px-4 py-2 text-xs sm:text-sm"
            onClick={() => setCreateOpen(true)}
          >
            <Plus className="h-4 w-4" />
            <span>New Course</span>
          </Button>
          <LinkButton
            href="/editor"
            variant="secondary"
            className="!min-h-9 gap-1.5 px-4 py-2 text-xs sm:text-sm"
          >
            <FilePlus2 className="h-4 w-4 text-primary" />
            <span>Block Editor</span>
          </LinkButton>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label="My Courses"
          value={courses.length}
          hint="Total studio tracks"
          href="/teacher/courses"
          icon={BookOpen}
          loading={loading}
        />
        <StatCard
          label="Published"
          value={publishedCount}
          hint="Live in catalog"
          href="/teacher/courses"
          icon={UserCheck}
          loading={loading}
        />
        <StatCard
          label="Lessons"
          value={lessons.length}
          hint="Structured modules"
          href="/teacher/lessons"
          icon={Layers3}
          loading={loading}
        />
        <StatCard
          label="Instructor Status"
          value={application?.status || (user?.role === "teacher" ? "Active" : "Applicant")}
          hint="Verification state"
          href="/teacher/onboarding"
          icon={Users}
        />
      </div>

      {loading ? (
        <LoadingState label="Loading teacher studio…" />
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          <Card className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-base font-semibold sm:text-lg">Recent Courses</h2>
              <Link
                href="/teacher/courses"
                className="inline-flex items-center gap-1 rounded-lg border border-border bg-muted/40 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                <span>Manage all</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {courses.length === 0 ? (
              <EmptyState
                icon={BookOpen}
                title="No courses created yet"
                description="Create your first course or apply for instructor access in Onboarding."
                action={
                  <>
                    <Button
                      type="button"
                      variant="primary"
                      className="!min-h-9 px-4 py-1.5 text-xs"
                      onClick={() => setCreateOpen(true)}
                    >
                      Create course
                    </Button>
                    <LinkButton
                      href="/teacher/onboarding"
                      variant="secondary"
                      className="!min-h-9 px-4 py-1.5 text-xs"
                    >
                      Onboarding
                    </LinkButton>
                  </>
                }
              />
            ) : (
              <div className="space-y-3">
                {courses.slice(0, 4).map((course) => (
                  <div
                    key={course.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-border bg-background/40 p-4 transition-colors hover:border-primary/35 sm:flex-row sm:items-center"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-semibold text-foreground">
                          {course.title}
                        </p>
                        <Chip
                          size="sm"
                          tone={course.status === "published" ? "primary" : "neutral"}
                        >
                          {course.status === "published"
                            ? "Public"
                            : course.status === "archived"
                              ? "Archived"
                              : "Private"}
                        </Chip>
                      </div>
                      {course.description ? (
                        <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                          {course.description}
                        </p>
                      ) : null}
                    </div>
                    <LinkButton
                      href={`/teacher/courses/${course.id}`}
                      variant="secondary"
                      className="!min-h-8 shrink-0 gap-1.5 px-3.5 py-1.5 text-xs"
                    >
                      <span>Open studio</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </LinkButton>
                  </div>
                ))}
              </div>
            )}
          </Card>

          <Card className="space-y-4 lg:col-span-5">
            <h2 className="text-base font-semibold sm:text-lg">Quick Actions</h2>
            <div className="grid gap-2.5">
              <button
                type="button"
                onClick={() => setCreateProblemOpen(true)}
                className="group flex cursor-pointer items-center justify-between gap-3 rounded-xl border border-border bg-background/40 px-3.5 py-3 text-left transition-colors hover:border-primary/45 hover:bg-muted/40"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                    <Code2 className="h-4 w-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground group-hover:text-primary">
                      Create coding problem
                    </p>
                    <p className="truncate text-xs text-muted-foreground">Publish sandbox lab</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
              </button>

              {[
                {
                  href: "/teacher/lessons/create",
                  label: "Add a new lesson",
                  hint: "Author block content",
                  icon: Layers3,
                },
                {
                  href: "/teacher/problems",
                  label: "Manage problem bank",
                  hint: "Edit authored challenges",
                  icon: Code2,
                },
                {
                  href: "/teacher/onboarding",
                  label: "Instructor onboarding",
                  hint: "Review verification profile",
                  icon: UserCheck,
                },
              ].map(({ href, label, hint, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-border bg-background/40 px-3.5 py-3 transition-colors hover:border-primary/45 hover:bg-muted/40"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-foreground group-hover:text-primary">
                        {label}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{hint}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              ))}
            </div>
          </Card>
        </div>
      )}

      <StudioModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create a course"
        description="Configure title, visibility, cover thumbnail, and summary."
      >
        <CourseCreateForm
          onCancel={() => setCreateOpen(false)}
          onCreated={(created) => {
            setCourses((prev) => [created, ...prev]);
            setCreateOpen(false);
          }}
        />
      </StudioModal>

      <StudioModal
        open={createProblemOpen}
        onClose={() => setCreateProblemOpen(false)}
        size="lg"
        title="Create coding problem"
        description="Attach a coding or debugging task with starter code to a lesson."
      >
        <ProblemCreateForm
          onCancel={() => setCreateProblemOpen(false)}
          onCreated={() => setCreateProblemOpen(false)}
        />
      </StudioModal>
    </div>
  );
}
