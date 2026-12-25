import { ActionLink, EmptyState, PageHeader } from "@/components/ui/surface";
import { BookOpen, Users } from "lucide-react";

export default function TeacherClassroomsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Teacher · Classrooms"
        title="Manage cohorts & classrooms"
        description="Organize learners into cohorts, share invite codes, and track milestone progress."
        actions={
          <ActionLink href="/teacher/students" variant="primary">
            <Users className="h-4 w-4" />
            View enrolled students
          </ActionLink>
        }
      />

      <EmptyState
        icon={BookOpen}
        title="No classroom cohorts created"
        description="View student enrollments and completion across your courses in Students & Analytics."
      />
    </div>
  );
}
