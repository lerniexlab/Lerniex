"use client";

import { ActionLink, EmptyState, PageHeader } from "@/components/ui/surface";
import { ArrowLeft, Users } from "lucide-react";
import { useParams } from "next/navigation";

export default function StudentClassroomDetailPage() {
  const params = useParams<{ classroomId: string }>();
  const classroomId = params?.classroomId || "";

  return (
    <div className="space-y-6">
      <ActionLink href="/student/classrooms" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to classrooms
      </ActionLink>

      <PageHeader
        eyebrow="Classroom cohort"
        title={`Cohort ${classroomId.slice(0, 12)}`}
        description="Cohort workspaces are not provisioned in the current backend release."
      />

      <EmptyState
        icon={Users}
        title="Classroom not found"
        description="Return to your enrolled courses or Coding Challenges."
        action={
          <ActionLink href="/student/practice" variant="primary" size="sm">
            Open Coding Challenges
          </ActionLink>
        }
      />
    </div>
  );
}
