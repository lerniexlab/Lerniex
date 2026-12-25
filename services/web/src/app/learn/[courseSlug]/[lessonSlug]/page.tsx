"use client";

import { SiteLayout } from "@/components/layout/site-layout";
import { LessonArticleReader } from "@/components/lesson-article-reader";
import { useParams } from "next/navigation";

export default function LessonReaderPage() {
  const params = useParams<{ courseSlug: string; lessonSlug: string }>();
  const courseSlug = params?.courseSlug || "course";
  const lessonSlug = params?.lessonSlug || "lesson";

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <LessonArticleReader
          lessonId={lessonSlug}
          courseId={courseSlug}
          backHref={`/courses/${courseSlug}`}
          backLabel="Back to course"
          lessonHrefBuilder={(targetId, resolvedCourseId) =>
            `/learn/${resolvedCourseId || courseSlug}/${targetId}`
          }
        />
      </div>
    </SiteLayout>
  );
}
