"use client";

import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import { formatLessonSummaryPreview } from "@/components/editor/engine";
import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Card, EmptyState, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { HttpError, httpClient } from "@/lib/http-client";
import type { CourseSummary } from "@/lib/sample-data";
import { ArrowLeft, BookOpen, CheckCircle2, PlayCircle } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type LessonRow = {
  id?: string;
  lessonId?: string;
  title: string;
  summary?: string | null;
  type?: string;
  position?: number;
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function resolveLessonId(lesson: LessonRow): string {
  return lesson.lessonId || lesson.id || "";
}

export default function CourseDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const slug = params?.slug || "";
  const [course, setCourse] = useState<CourseSummary | null>(null);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [enrolled, setEnrolled] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");
      try {
        let matched: CourseSummary | undefined;

        if (UUID_REGEX.test(slug)) {
          const res = await httpClient.get<{ data: CourseSummary }>(`/api/learning/courses/${slug}`);
          matched = res.data;
        } else {
          const listRes = await httpClient.get<{ data: CourseSummary[] }>("/api/learning/courses");
          matched = listRes.data?.find((c) => c.slug === slug || c.id === slug);
        }

        if (!active) return;

        if (!matched) {
          setCourse(null);
          setError("Course not found.");
          return;
        }

        setCourse(matched);
        try {
          const lessonRes = await httpClient.get<{ data: LessonRow[] }>(
            `/api/learning/courses/${matched.id}/lessons`,
          );
          if (active) setLessons(Array.isArray(lessonRes.data) ? lessonRes.data : []);
        } catch {
          if (active) setLessons([]);
        }
      } catch (cause) {
        if (!active) return;
        setCourse(null);
        setError(cause instanceof Error ? cause.message : "Could not load course details.");
      }
    }

    void load().finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  const handleEnroll = async () => {
    if (!course) return;
    setEnrolling(true);
    try {
      await httpClient.post(`/api/learning/courses/${course.id}/enroll`);
      setEnrolled(true);
      toast.success(`Enrolled in ${course.title}!`);
    } catch (cause) {
      if (cause instanceof HttpError && cause.status === 401) {
        toast.error("Please sign in to enroll in this course.");
        router.push("/login");
      } else if (cause instanceof HttpError && cause.status === 409) {
        setEnrolled(true);
        toast.info("You are already enrolled in this course.");
      } else {
        toast.error(cause instanceof Error ? cause.message : "Could not enroll in course.");
      }
    } finally {
      setEnrolling(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-6">
        <LinkButton
          href="/courses"
          variant="secondary"
          className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to catalog</span>
        </LinkButton>
      </div>

      {loading ? (
        <LoadingState label="Loading course syllabus…" />
      ) : !course ? (
        <EmptyState
          icon={BookOpen}
          title="Course unavailable"
          description={error || "This course may have been unpublished or removed."}
          action={
            <LinkButton href="/courses" variant="primary" className="!min-h-8 px-3.5 py-1.5 text-xs">
              Browse catalog
            </LinkButton>
          }
        />
      ) : (
        <>
          {error ? (
            <Notice tone="error" className="mb-6">
              {error}
            </Notice>
          ) : null}

          <PageHeader
            eyebrow={course.level || (course.status === "published" ? "Public Course" : "Course")}
            title={course.title}
            description={course.description || "Hands-on lessons and structured modules."}
            actions={
              <>
                <Button
                  variant={enrolled ? "secondary" : "primary"}
                  onClick={handleEnroll}
                  disabled={enrolling || enrolled}
                >
                  <CheckCircle2 className={`h-4 w-4${enrolled ? " text-primary" : ""}`} />
                  {enrolled ? "Enrolled" : enrolling ? "Enrolling…" : "Enroll in course"}
                </Button>
                {lessons[0] ? (
                  <LinkButton
                    href={`/learn/${course.id}/${resolveLessonId(lessons[0])}`}
                    variant="secondary"
                  >
                    <PlayCircle className="h-4 w-4 text-primary" />
                    <span>Start first lesson</span>
                  </LinkButton>
                ) : null}
              </>
            }
          />

          {course.thumbnailUrl ? (
            <div className="mb-6 overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
              <CourseThumbnail
                title={course.title}
                thumbnailUrl={course.thumbnailUrl}
                index={0}
                code={course.code}
                level={course.level || "Public"}
              />
            </div>
          ) : null}

          <Card className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-semibold">
                <BookOpen className="h-5 w-5 text-primary" />
                Course Curriculum
              </h2>
              <Chip size="sm">
                {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
              </Chip>
            </div>

            {lessons.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No lessons published in this course yet.
              </p>
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border">
                {lessons.map((lesson, idx) => {
                  const targetId = resolveLessonId(lesson);
                  const previewText = formatLessonSummaryPreview(
                    lesson.summary,
                    "Open lesson article to read full content.",
                  );
                  return (
                    <div
                      key={targetId || `lesson-${idx}`}
                      className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold">
                          {lesson.title || `Lesson ${idx + 1}`}
                        </p>
                        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                          {previewText}
                        </p>
                      </div>
                      <LinkButton
                        href={`/learn/${course.id}/${targetId}`}
                        variant="secondary"
                        className="!min-h-8 shrink-0 px-3 py-1.5 text-xs"
                      >
                        Open lesson
                      </LinkButton>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>
        </>
      )}
    </div>
  );
}
