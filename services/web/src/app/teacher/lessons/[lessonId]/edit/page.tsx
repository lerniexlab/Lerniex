import { EditLessonPage } from "@/components/teacher-course-studio";

export default function EditLessonRoute({ params }: { params: { lessonId: string } }) {
  return <EditLessonPage lessonId={params.lessonId} />;
}
