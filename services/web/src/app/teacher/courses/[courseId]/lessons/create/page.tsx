import { CreateLessonPage } from "@/components/teacher-course-studio";

export default function CreateCourseLessonRoute({ params }: { params: { courseId: string } }) {
  return <CreateLessonPage initialCourseId={params.courseId} />;
}
