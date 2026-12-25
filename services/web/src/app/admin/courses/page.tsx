"use client";

import { Button } from "@/components/ui/buttons/button";
import { ActionLink, Badge, Card, EmptyState, LoadingState, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { courseStatusSchema } from "@lerniex/schemas";
import { BookOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type AdminCourse = {
  courseId?: string;
  id?: string;
  title: string;
  slug?: string;
  authorUsername?: string | null;
  status: "draft" | "published" | "archived";
};

export default function AdminCoursesPage() {
  const [courses, setCourses] = useState<AdminCourse[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    httpClient
      .get<{ data: AdminCourse[] }>("/api/admin/courses")
      .then(({ data }) => {
        setCourses(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setCourses([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const updateStatus = async (courseId: string, status: "published" | "draft" | "archived") => {
    const parsed = courseStatusSchema.safeParse({ status });
    if (!parsed.success) return;

    try {
      await httpClient.patch(`/api/admin/courses/${courseId}/status`, parsed.data);
      setCourses((prev) =>
        prev.map((c) => ((c.courseId || c.id) === courseId ? { ...c, status } : c)),
      );
      toast.success(`Course marked as ${status}.`);
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update course status.");
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Courses"
        title="Course moderation"
        description="Inspect all courses across instructors and adjust publishing status."
      />

      {loading ? (
        <LoadingState label="Loading courses…" />
      ) : courses.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No courses returned"
          description="Courses created by instructors will appear here for moderation."
        />
      ) : (
        <div className="space-y-3">
          {courses.map((course) => {
            const id = course.courseId || course.id || course.title;
            return (
              <Card key={id} className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold">{course.title}</span>
                    <Badge tone={course.status === "published" ? "success" : "warning"}>
                      {course.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">ID: {id}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="framed"
                    className="!min-h-8 px-3 py-1.5 text-xs"
                    onClick={() => updateStatus(id, "published")}
                  >
                    Publish
                  </Button>
                  <Button
                    variant="framed"
                    className="!min-h-8 px-3 py-1.5 text-xs"
                    onClick={() => updateStatus(id, "archived")}
                  >
                    Archive
                  </Button>
                  <ActionLink href={`/courses/${id}`} variant="framed" size="sm">
                    View
                  </ActionLink>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
