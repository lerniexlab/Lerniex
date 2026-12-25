import { CreateLessonPage } from "@/components/teacher-course-studio";

export default function CreateLessonRoute({
  searchParams,
}: {
  searchParams?: { courseId?: string | string[] };
}) {
  const courseId = Array.isArray(searchParams?.courseId)
    ? searchParams.courseId[0]
    : searchParams?.courseId;

  return <CreateLessonPage initialCourseId={courseId} />;
}
