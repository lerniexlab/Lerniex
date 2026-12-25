import { ActionLink, EmptyState, PageHeader } from "@/components/ui/surface";
import { ClipboardCheck, Code2 } from "lucide-react";

export default function TeacherAssessmentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Teacher · Assessments"
        title="Exams & checkpoints"
        description="Design timed assessments combining multiple-choice concepts and sandbox tasks."
        actions={
          <ActionLink href="/teacher/problems/create" variant="primary">
            <Code2 className="h-4 w-4" />
            Create practical problem
          </ActionLink>
        }
      />

      <EmptyState
        icon={ClipboardCheck}
        title="No assessments configured"
        description="Create practical coding problems attached to your lessons to evaluate learners."
        action={
          <ActionLink href="/teacher/problems" variant="framed" size="sm">
            Open Practical Problems
          </ActionLink>
        }
      />
    </div>
  );
}
