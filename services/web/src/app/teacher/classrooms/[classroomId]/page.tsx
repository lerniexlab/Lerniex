"use client";

import { ActionLink, EmptyState, PageHeader } from "@/components/ui/surface";
import { ArrowLeft, Users } from "lucide-react";
import { useParams } from "next/navigation";

export default function TeacherClassroomDetailPage() {
  const params = useParams<{ classroomId: string }>();
  const classroomId = params?.classroomId || "";

  return (
    <div className="space-y-6">
      <ActionLink href="/teacher/classrooms" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to classrooms
      </ActionLink>

      <PageHeader
        eyebrow="Teacher · Cohort"
        title={`Cohort ${classroomId.slice(0, 12)}`}
        description="Cohort workspaces are managed through enrolled course rosters."
      />

      <EmptyState
        icon={Users}
        title="Cohort unavailable"
        description="Inspect enrolled learners across your published courses in Teacher Students."
        action={
          <ActionLink href="/teacher/students" variant="primary" size="sm">
            View Students
          </ActionLink>
        }
      />
    </div>
  );
}
