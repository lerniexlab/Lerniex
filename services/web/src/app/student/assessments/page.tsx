import { LinkButton } from "@/components/ui/buttons/link-button";
import { EmptyState, PageHeader } from "@/components/ui/surface";
import { ClipboardCheck } from "lucide-react";

export default function StudentAssessmentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student · Assessments"
        title="Timed checkpoints & exams"
        description="Verify your mastery with timed quizzes and practical debugging sprints."
      />

      <EmptyState
        icon={ClipboardCheck}
        title="No assessments scheduled"
        description="Use Coding Challenges and Courses to practice and track evaluated submissions."
        action={
          <LinkButton
            href="/student/practice"
            variant="primary"
            className="!min-h-8 px-3.5 py-1.5 text-xs"
          >
            Open Coding Challenges
          </LinkButton>
        }
      />
    </div>
  );
}
