"use client";

import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import { EmptyState, LoadingState, Notice } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import type { CourseSummary } from "@/lib/sample-data";
import { ArrowUpRight, BookOpen, Layers, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const LEVEL_FILTERS = ["all", "Beginner", "Intermediate", "Advanced"] as const;
type LevelFilter = (typeof LEVEL_FILTERS)[number];

export default function CoursesCatalogPage() {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState<LevelFilter>("all");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    httpClient
      .get<{ data: CourseSummary[] }>("/api/learning/courses", {
        query: search.trim() ? { search: search.trim() } : undefined,
      })
      .then(({ data }) => {
        if (!active) return;
        setCourses(Array.isArray(data) ? data : []);
      })
      .catch((cause) => {
        if (!active) return;
        setCourses([]);
        setError(cause instanceof Error ? cause.message : "Could not load published courses.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search]);

  const visibleCourses = useMemo(() => {
    const q = search.trim().toLowerCase();
    return courses.filter((course) => {
      const matchesSearch =
        !q ||
        `${course.title} ${course.description ?? ""} ${course.code ?? ""} ${course.department ?? ""}`
          .toLowerCase()
          .includes(q);
      const matchesLevel =
        levelFilter === "all" ||
        (course.level ?? "").toLowerCase() === levelFilter.toLowerCase();
      return matchesSearch && matchesLevel;
    });
  }, [courses, search, levelFilter]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="sr-only">Course Catalog</h1>

      <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-border bg-surface/80 p-3 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <label htmlFor="catalog-search" className="relative block w-full sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="catalog-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search courses or topics…"
              className="pl-9 pr-9"
            />
            {search ? (
              <button
                type="button"
                aria-label="Clear search"
                data-tooltip="Clear search"
                data-tooltip-pos="top"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </label>

          <div
            role="group"
            aria-label="Filter by level"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/50 p-1"
          >
            {LEVEL_FILTERS.map((level) => {
              const active = levelFilter === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setLevelFilter(level)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-surface font-semibold text-primary shadow-xs ring-1 ring-primary/25"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {level === "all" ? "All" : level}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
          <Chip size="sm">
            {visibleCourses.length} {visibleCourses.length === 1 ? "Course" : "Courses"}
          </Chip>
          <LinkButton
            href="/student/courses"
            variant="secondary"
            className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
          >
            <span>My Courses</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </LinkButton>
        </div>
      </div>

      {error ? (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      ) : null}

      {loading ? (
        <LoadingState label="Loading course catalog…" />
      ) : visibleCourses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={courses.length === 0 ? "No published courses yet" : "No courses match your filters"}
          description={
            courses.length === 0
              ? "Instructors can create and publish courses from Teacher Studio."
              : "Try a broader keyword or reset your level filter to view available courses."
          }
          action={
            search || levelFilter !== "all" ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setSearch("");
                  setLevelFilter("all");
                }}
              >
                Reset filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleCourses.map((course, idx) => (
            <article
              key={course.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-border bg-surface shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md"
            >
              <CourseThumbnail
                title={course.title}
                thumbnailUrl={course.thumbnailUrl}
                index={idx}
                code={course.code}
                level={course.level}
              />

              <div className="flex flex-1 flex-col justify-between gap-4 p-5">
                <div>
                  {course.department ? (
                    <p className="mb-1.5 inline-flex items-center gap-1.5 font-mono text-[11px] font-medium text-primary/90">
                      <Layers className="h-3 w-3 shrink-0" />
                      <span>{course.department}</span>
                    </p>
                  ) : null}

                  <h2 className="text-[17px] font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                    {course.title}
                  </h2>

                  <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                    {course.description || "Structured curriculum with hands-on lessons."}
                  </p>
                </div>

                <div className="flex items-center justify-between gap-3 border-t border-border pt-3.5">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {course.lessonsCount ? `${course.lessonsCount} lessons` : "Interactive"} ·{" "}
                    {course.duration || "Self-paced"}
                  </span>
                  <LinkButton
                    href={`/courses/${course.id}`}
                    variant="primary"
                    className="!min-h-8 px-3.5 py-1.5 text-xs"
                  >
                    <span>Open Course</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </LinkButton>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
