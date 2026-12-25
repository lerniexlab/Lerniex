"use client";

import { formatLessonSummaryPreview } from "@/components/editor/engine";
import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Card, EmptyState, LoadingState, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient, HttpError } from "@/lib/http-client";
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
  position?: number;
};

type ProgressRow = {
  lessonId: string;
  status: string;
  progressPercent: number;
};

function getLessonId(lesson: LessonRow): string {
  return lesson.lessonId || lesson.id || "";
}

export default function StudentCourseDetailPage() {
  const params = useParams<{ courseId: string }>();
  const router = useRouter();
  const courseId = params?.courseId || "";
  const [course, setCourse] = useState<CourseSummary | null>(null);
  const [lessons, setLessons] = useState<LessonRow[]>([]);
  const [completedIds, setCompletedIds] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);

    Promise.allSettled([
      httpClient.get<{ data: CourseSummary }>(`/api/learning/courses/${courseId}`),
      httpClient.get<{ data: LessonRow[] }>(`/api/learning/courses/${courseId}/lessons`),
      httpClient.get<{ data: ProgressRow[] }>("/api/learning/progress"),
    ])
      .then(([cRes, lRes, pRes]) => {
        if (!active) return;

        if (cRes.status === "fulfilled" && cRes.value.data) {
          setCourse(cRes.value.data);
        } else {
          const message =
            cRes.status === "rejected" && cRes.reason instanceof Error
              ? cRes.reason.message
              : "Course not found or unavailable.";
          setError(message);
          setCourse(null);
        }

        if (lRes.status === "fulfilled" && Array.isArray(lRes.value.data)) {
          setLessons(lRes.value.data);
        } else {
          setLessons([]);
        }

        if (pRes.status === "fulfilled" && Array.isArray(pRes.value.data)) {
          const nextMap: Record<string, boolean> = {};
          for (const row of pRes.value.data) {
            if (row.lessonId && (row.status === "completed" || row.progressPercent >= 100)) {
              nextMap[row.lessonId] = true;
            }
          }
          setCompletedIds(nextMap);
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [courseId]);

  const toggleProgress = async (lessonId: string) => {
    if (!lessonId) return;
    const prevValue = Boolean(completedIds[lessonId]);
    const next = !prevValue;
    setCompletedIds((prev) => ({ ...prev, [lessonId]: next }));
    try {
      await httpClient.post(`/api/learning/lessons/${lessonId}/progress`, { completed: next });
      toast.success(next ? "Lesson completed!" : "Marked incomplete.");
    } catch (cause) {
      setCompletedIds((prev) => ({ ...prev, [lessonId]: prevValue }));
      if (cause instanceof HttpError && cause.status === 401) {
        toast.info("Sign in to save lesson progress.");
        router.push("/login");
        return;
      }
      toast.error(cause instanceof Error ? cause.message : "Could not update progress.");
    }
  };

  if (loading) {
    return <LoadingState label="Loading course workspace…" />;
  }

  if (!course) {
    return (
      <div className="space-y-4">
        <LinkButton
          href="/student/courses"
          variant="secondary"
          className="!min-h-8 w-fit gap-1.5 px-3 py-1.5 text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to my courses</span>
        </LinkButton>
        {error ? <Notice tone="error">{error}</Notice> : null}
        <EmptyState
          icon={BookOpen}
          title="Course unavailable"
          description="This course could not be loaded or is no longer published."
        />
      </div>
    );
  }

  const firstLessonId = lessons[0] ? getLessonId(lessons[0]) : "";

  return (
    <div className="space-y-6">
      <LinkButton
        href="/student/courses"
        variant="secondary"
        className="!min-h-8 w-fit gap-1.5 px-3 py-1.5 text-xs"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to my courses</span>
      </LinkButton>

      <PageHeader
        eyebrow="Student · Course"
        title={course.title}
        description={course.description || "Structured lessons and guided course reading."}
        actions={
          firstLessonId ? (
            <LinkButton
              href={`/student/learn/${firstLessonId}?courseId=${encodeURIComponent(course.id)}`}
              variant="primary"
              className="!min-h-9 gap-2 px-4 py-2 text-xs sm:text-sm"
            >
              <PlayCircle className="h-4 w-4" />
              <span>Start reading</span>
            </LinkButton>
          ) : undefined
        }
      />

      <Card className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="flex items-center gap-2 text-base font-semibold">
            <BookOpen className="h-4 w-4 text-primary" />
            <span>Syllabus</span>
          </h2>
          <Chip size="sm" tone="primary">
            {lessons.length} {lessons.length === 1 ? "lesson" : "lessons"}
          </Chip>
        </div>

        <div className="divide-y divide-border rounded-xl border border-border">
          {lessons.map((lesson, idx) => {
            const id = getLessonId(lesson);
            const done = Boolean(completedIds[id]);
            const previewText = formatLessonSummaryPreview(
              lesson.summary,
              "Read lesson article and key takeaways.",
            );
            return (
              <div
                key={id || `lesson-${idx}`}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] font-semibold text-primary">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <p className="truncate text-sm font-semibold">
                      {lesson.title || `Lesson ${idx + 1}`}
                    </p>
                  </div>
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{previewText}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <Button
                    type="button"
                    variant={done ? "primary" : "secondary"}
                    className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
                    onClick={() => toggleProgress(id)}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    <span>{done ? "Done" : "Mark done"}</span>
                  </Button>
                  <LinkButton
                    href={`/student/learn/${id}?courseId=${encodeURIComponent(course.id)}`}
                    variant="primary"
                    className="!min-h-8 gap-1.5 px-3.5 py-1.5 text-xs"
                  >
                    <PlayCircle className="h-3.5 w-3.5" />
                    <span>Study</span>
                  </LinkButton>
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
