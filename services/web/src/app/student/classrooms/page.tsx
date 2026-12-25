"use client";

import { ActionLink, EmptyState, PageHeader } from "@/components/ui/surface";
import { Users } from "lucide-react";

export default function StudentClassroomsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student · Classrooms"
        title="Cohorts & study groups"
        description="Collaborate with instructors, view weekly schedules, and access cohort modules."
      />

      <EmptyState
        icon={Users}
        title="No classroom cohorts enrolled"
        description="Enroll in self-paced courses or open Coding Challenges to continue learning."
        action={
          <ActionLink href="/student/courses" variant="primary" size="sm">
            View My Courses
          </ActionLink>
        }
      />
    </div>
  );
}
