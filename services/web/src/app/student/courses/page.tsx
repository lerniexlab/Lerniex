"use client";

import { CourseThumbnail } from "@/components/courses/course-thumbnail";
import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Input } from "@/components/ui/input";
import { Card, EmptyState, LoadingState, PageHeader } from "@/components/ui/surface";
import { httpClient, HttpError } from "@/lib/http-client";
import type { CourseSummary } from "@/lib/sample-data";
import { BookOpen, Search, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";

type EnrollmentRow = {
  courseId: string;
  title?: string;
  description?: string | null;
  slug?: string;
  thumbnailUrl?: string | null;
  status?: string;
};

export default function StudentCoursesPage() {
  const router = useRouter();
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [catalog, setCatalog] = useState<CourseSummary[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [enrRes, catRes] = await Promise.allSettled([
        httpClient.get<{ data: EnrollmentRow[] }>("/api/learning/enrollments"),
        httpClient.get<{ data: CourseSummary[] }>("/api/learning/courses"),
      ]);
      setEnrollments(
        enrRes.status === "fulfilled" && Array.isArray(enrRes.value.data)
          ? enrRes.value.data
          : [],
      );
      setCatalog(
        catRes.status === "fulfilled" && Array.isArray(catRes.value.data)
          ? catRes.value.data
          : [],
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleEnroll = async (courseId: string) => {
    try {
      await httpClient.post(`/api/learning/courses/${courseId}/enroll`);
      toast.success("Enrolled in course!");
      await load();
    } catch (cause) {
      if (cause instanceof HttpError && cause.status === 401) {
        toast.info("Sign in to enroll in courses.");
        router.push("/login");
        return;
      }
      toast.error(cause instanceof Error ? cause.message : "Could not enroll in course.");
    }
  };

  const handleUnenroll = async (courseId: string) => {
    try {
      await httpClient.delete(`/api/learning/courses/${courseId}/enroll`);
      setEnrollments((prev) => prev.filter((e) => e.courseId !== courseId));
      toast.success("Enrollment removed.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not remove enrollment.");
    }
  };

  const filteredCatalog = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? catalog.filter((c) => `${c.title} ${c.description ?? ""}`.toLowerCase().includes(q))
      : catalog;
  }, [catalog, search]);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Student · Courses"
        title="My courses & catalog"
        description="Resume enrolled tracks or join new courses directly from the catalog."
      />

      {/* Enrolled Section */}
      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Enrolled Courses</h2>
        {loading ? (
          <LoadingState label="Loading enrollments…" />
        ) : enrollments.length === 0 ? (
          <EmptyState
            icon={BookOpen}
            title="You are not enrolled in any live courses yet"
            description="Pick a course below to start tracking your lessons."
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {enrollments.map((item, idx) => (
              <Card
                key={item.courseId}
                className="group flex flex-col justify-between gap-4 overflow-hidden !p-0"
              >
                <CourseThumbnail
                  title={item.title || `Course ${item.courseId.slice(0, 8)}`}
                  thumbnailUrl={item.thumbnailUrl}
                  index={idx}
                  level="Enrolled"
                />
                <div className="flex flex-1 flex-col justify-between gap-4 px-5 pb-5">
                  <div>
                    <h3 className="text-base font-semibold">
                      {item.title || `Course ${item.courseId.slice(0, 8)}`}
                    </h3>
                    {item.description ? (
                      <p className="mt-1.5 line-clamp-2 text-sm text-muted-foreground">
                        {item.description}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                    <LinkButton
                      href={`/student/courses/${item.courseId}`}
                      variant="primary"
                      className="!min-h-8 px-3.5 py-1.5 text-xs"
                    >
                      Open course
                    </LinkButton>
                    <Button
                      type="button"
                      variant="secondary"
                      className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
                      onClick={() => handleUnenroll(item.courseId)}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Leave
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Discover More */}
      <section className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold">Discover Courses</h2>
          <label htmlFor="student-course-search" className="relative block w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="student-course-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter catalog…"
              className="pl-9"
            />
          </label>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {filteredCatalog.map((course, idx) => (
            <Card
              key={course.id}
              className="group flex flex-col justify-between gap-4 overflow-hidden !p-0"
            >
              <CourseThumbnail
                title={course.title}
                thumbnailUrl={course.thumbnailUrl}
                index={idx}
                level={course.level || "Public"}
              />
              <div className="flex flex-1 flex-col justify-between gap-4 px-5 pb-5">
                <div>
                  <h3 className="text-base font-semibold">{course.title}</h3>
                  <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">
                    {course.description || "Structured interactive curriculum."}
                  </p>
                </div>
                <div className="flex items-center gap-2 border-t border-border pt-3">
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => handleEnroll(course.id)}
                    className="!min-h-8 flex-1 px-3.5 py-1.5 text-xs"
                  >
                    Enroll
                  </Button>
                  <LinkButton
                    href={`/student/courses/${course.id}`}
                    variant="secondary"
                    className="!min-h-8 px-3 py-1.5 text-xs"
                  >
                    Preview
                  </LinkButton>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
