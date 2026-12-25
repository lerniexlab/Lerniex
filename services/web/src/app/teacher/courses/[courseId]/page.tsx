import { TeacherCoursePage } from "@/components/teacher-course-studio";

export default function TeacherCourseRoute({ params }: { params: { courseId: string } }) {
  return <TeacherCoursePage courseId={params.courseId} />;
}
