"use client";

import { PreviewRenderer } from "@/components/editor/components/PreviewRenderer";
import { getDocumentStats, parseLessonDocument } from "@/components/editor/engine";
import { useTheme } from "@/components/theme-provider";
import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { EmptyState, LoadingState } from "@/components/ui/surface";
import { HttpError, httpClient } from "@/lib/http-client";
import type { CourseSummary } from "@/lib/sample-data";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ListOrdered,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type LessonRecord = {
  id?: string;
  lessonId?: string;
  sectionId?: string;
  title: string;
  summary?: string | null;
  type?: string;
  position?: number;
  courseTitle?: string;
};

type ReadingScale = "compact" | "default" | "comfortable";

export interface LessonArticleReaderProps {
  lessonId: string;
  courseId?: string;
  backHref: string;
  backLabel: string;
  lessonHrefBuilder: (targetLessonId: string, resolvedCourseId?: string) => string;
}

function resolveLessonId(lesson: LessonRecord): string {
  return lesson.lessonId || lesson.id || "";
}

/**
 * Course lesson study reader that renders canonical LerniexDocument articles
 * via PreviewRenderer alongside persisted course outline and progress tracking.
 */
export function LessonArticleReader({
  lessonId,
  courseId,
  backHref,
  backLabel,
  lessonHrefBuilder,
}: LessonArticleReaderProps) {
  const { resolvedTheme } = useTheme();
  const router = useRouter();
  const [course, setCourse] = useState<CourseSummary | null>(null);
  const [lessons, setLessons] = useState<LessonRecord[]>([]);
  const [completedMap, setCompletedMap] = useState<Record<string, boolean>>({});
  const [scale, setScale] = useState<ReadingScale>("default");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        let effectiveCourseId = courseId;

        if (!effectiveCourseId && lessonId) {
          const singleRes = await httpClient.get<{ data: LessonRecord }>(
            `/api/learning/lessons/${lessonId}`,
          );
          if (!active) return;
          if (singleRes.data?.sectionId) {
            effectiveCourseId = singleRes.data.sectionId;
          } else if (singleRes.data) {
            setLessons([singleRes.data]);
            return;
          }
        }

        if (!effectiveCourseId) {
          setError("Lesson not found.");
          return;
        }

        const [courseRes, lessonsRes, progressRes] = await Promise.allSettled([
          httpClient.get<{ data: CourseSummary }>(`/api/learning/courses/${effectiveCourseId}`),
          httpClient.get<{ data: LessonRecord[] }>(
            `/api/learning/courses/${effectiveCourseId}/lessons`,
          ),
          httpClient.get<{ data: Array<{ lessonId: string; status: string }> }>(
            "/api/learning/progress",
          ),
        ]);

        if (!active) return;

        if (courseRes.status === "fulfilled" && courseRes.value.data) {
          setCourse(courseRes.value.data);
        }

        if (lessonsRes.status === "fulfilled" && Array.isArray(lessonsRes.value.data)) {
          setLessons(lessonsRes.value.data);
        } else {
          setLessons([]);
        }

        if (progressRes.status === "fulfilled" && Array.isArray(progressRes.value.data)) {
          const nextMap: Record<string, boolean> = {};
          for (const row of progressRes.value.data) {
            if (row.status === "completed") nextMap[row.lessonId] = true;
          }
          setCompletedMap(nextMap);
        }
      } catch (cause) {
        if (!active) return;
        setError(cause instanceof Error ? cause.message : "Could not load lesson article.");
      }
    }

    void load().finally(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [courseId, lessonId]);

  const activeIndex = useMemo(() => {
    const idx = lessons.findIndex((item) => resolveLessonId(item) === lessonId);
    return idx >= 0 ? idx : 0;
  }, [lessons, lessonId]);

  const activeLesson = lessons[activeIndex] ?? null;
  const activeLessonId = activeLesson ? resolveLessonId(activeLesson) : lessonId;
  const isCompleted = Boolean(completedMap[activeLessonId]);

  const lessonDocument = useMemo(
    () => parseLessonDocument(activeLesson?.summary),
    [activeLesson?.summary],
  );

  const stats = useMemo(() => getDocumentStats(lessonDocument), [lessonDocument]);
  const readMinutes = Math.max(1, Math.ceil(stats.words / 180));

  const prevLesson = activeIndex > 0 ? lessons[activeIndex - 1] : null;
  const nextLesson = activeIndex < lessons.length - 1 ? lessons[activeIndex + 1] : null;

  const toggleComplete = async () => {
    const next = !isCompleted;
    setSaving(true);
    try {
      await httpClient.post(`/api/learning/lessons/${activeLessonId}/progress`, {
        completed: next,
      });
      setCompletedMap((prev) => ({ ...prev, [activeLessonId]: next }));
      toast.success(next ? "Lesson marked as completed!" : "Completion cleared.");
    } catch (cause) {
      if (cause instanceof HttpError && cause.status === 401) {
        toast.error("Please sign in to save lesson progress.");
        router.push("/login");
      } else {
        toast.error(cause instanceof Error ? cause.message : "Could not update progress.");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <LoadingState label="Loading lesson article…" />;
  }

  if (!activeLesson) {
    return (
      <div className="space-y-4">
        <LinkButton
          href={backHref}
          variant="secondary"
          className="!min-h-8 w-fit gap-1.5 px-3 py-1.5 text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </LinkButton>
        <EmptyState
          icon={BookOpen}
          title="Lesson unavailable"
          description={error || "This lesson could not be found or has not been published yet."}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <LinkButton
          href={backHref}
          variant="secondary"
          className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{backLabel}</span>
        </LinkButton>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="group"
            aria-label="Reading text size"
            className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-muted/50 p-0.5"
          >
            {(
              [
                { id: "compact", label: "A-", tip: "Compact text" },
                { id: "default", label: "A", tip: "Default text" },
                { id: "comfortable", label: "A+", tip: "Comfortable text" },
              ] as const
            ).map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={scale === option.id}
                data-tooltip={option.tip}
                data-tooltip-pos="bottom"
                onClick={() => setScale(option.id)}
                className={`cursor-pointer rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                  scale === option.id
                    ? "bg-surface text-foreground shadow-xs"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          <Button
            type="button"
            variant={isCompleted ? "secondary" : "primary"}
            className="!min-h-8 gap-1.5 px-3.5 py-1.5 text-xs"
            onClick={toggleComplete}
            disabled={saving}
          >
            <CheckCircle2 className={`h-3.5 w-3.5${isCompleted ? " text-primary" : ""}`} />
            <span>{isCompleted ? "Completed" : "Mark complete"}</span>
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <article
          className={`rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-9 ${
            lessons.length > 1 ? "lg:col-span-8" : "mx-auto w-full max-w-4xl lg:col-span-12"
          }`}
        >
          <header className="space-y-3 border-b border-border pb-6">
            <div className="flex flex-wrap items-center gap-2">
              {course || activeLesson.courseTitle ? (
                <Chip size="sm" tone="primary">
                  <BookOpen className="h-3 w-3" />
                  <span>{course?.title || activeLesson.courseTitle}</span>
                </Chip>
              ) : null}
              {lessons.length > 0 ? (
                <Chip size="sm">
                  Lesson {activeIndex + 1} of {lessons.length}
                </Chip>
              ) : null}
              {isCompleted ? (
                <Chip size="sm" tone="primary">
                  <CheckCircle2 className="h-3 w-3" />
                  <span>Completed</span>
                </Chip>
              ) : null}
              <span className="inline-flex items-center gap-1 font-mono text-xs text-muted-foreground">
                <Clock className="h-3.5 w-3.5" />
                {readMinutes} min read
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
              {activeLesson.title || `Lesson ${activeIndex + 1}`}
            </h1>
          </header>

          <div
            className="lerniex-preview-viewport !border-0 !bg-transparent !p-0 pt-6"
            data-preview-scale={scale}
          >
            <PreviewRenderer
              document={lessonDocument}
              theme={resolvedTheme === "dark" ? "dark" : "light"}
              emptyMessage="This lesson does not have article content published yet."
            />
          </div>

          {prevLesson || nextLesson ? (
            <nav
              aria-label="Lesson navigation"
              className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6"
            >
              {prevLesson ? (
                <LinkButton
                  href={lessonHrefBuilder(resolveLessonId(prevLesson), course?.id)}
                  variant="secondary"
                  className="!min-h-9 gap-2 px-3.5 py-2 text-xs"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span className="max-w-[14rem] truncate">{prevLesson.title}</span>
                </LinkButton>
              ) : (
                <span />
              )}

              {nextLesson ? (
                <LinkButton
                  href={lessonHrefBuilder(resolveLessonId(nextLesson), course?.id)}
                  variant="primary"
                  className="!min-h-9 gap-2 px-3.5 py-2 text-xs"
                >
                  <span className="max-w-[14rem] truncate">{nextLesson.title}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </LinkButton>
              ) : null}
            </nav>
          ) : null}
        </article>

        {lessons.length > 1 ? (
          <aside className="lg:col-span-4">
            <div className="rounded-2xl border border-border bg-surface p-4 shadow-xs lg:sticky lg:top-20">
              <div className="mb-3 flex items-center justify-between gap-2 border-b border-border pb-3">
                <span className="inline-flex items-center gap-2 text-sm font-semibold">
                  <ListOrdered className="h-4 w-4 text-primary" />
                  Course Lessons
                </span>
                <Chip size="sm">{lessons.length}</Chip>
              </div>

              <div className="space-y-1.5">
                {lessons.map((item, idx) => {
                  const targetId = resolveLessonId(item);
                  const active = targetId === activeLessonId;
                  const done = Boolean(completedMap[targetId]);
                  return (
                    <Link
                      key={targetId || `lesson-${idx}`}
                      href={lessonHrefBuilder(targetId, course?.id)}
                      className={`flex items-start gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                        active
                          ? "bg-primary/10 font-semibold text-primary ring-1 ring-primary/25"
                          : "text-muted-foreground hover:bg-muted/70 hover:text-foreground"
                      }`}
                    >
                      <span className="mt-0.5 font-mono text-[11px] font-semibold">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1 leading-snug">
                        {item.title || `Lesson ${idx + 1}`}
                      </span>
                      {done ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          </aside>
        ) : null}
      </div>
    </div>
  );
}
