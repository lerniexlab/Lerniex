"use client";

import { LessonArticleReader } from "@/components/lesson-article-reader";
import { LoadingState } from "@/components/ui/surface";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";

function StudentLessonReaderContent() {
  const params = useParams<{ lessonId: string }>();
  const searchParams = useSearchParams();
  const lessonId = params?.lessonId || "";
  const courseId = searchParams.get("courseId") || undefined;

  return (
    <LessonArticleReader
      lessonId={lessonId}
      courseId={courseId}
      backHref={courseId ? `/student/courses/${courseId}` : "/student/courses"}
      backLabel={courseId ? "Back to course" : "Back to courses"}
      lessonHrefBuilder={(targetId, resolvedCourseId) =>
        resolvedCourseId
          ? `/student/learn/${targetId}?courseId=${encodeURIComponent(resolvedCourseId)}`
          : `/student/learn/${targetId}`
      }
    />
  );
}

export default function StudentLearnLessonPage() {
  return (
    <Suspense fallback={<LoadingState label="Loading lesson article…" />}>
      <StudentLessonReaderContent />
    </Suspense>
  );
}
