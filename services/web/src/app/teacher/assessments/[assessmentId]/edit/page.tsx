"use client";

import { ActionLink, EmptyState, PageHeader } from "@/components/ui/surface";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import { useParams } from "next/navigation";

export default function TeacherEditAssessmentPage() {
  const params = useParams<{ assessmentId: string }>();
  const assessmentId = params?.assessmentId || "";

  return (
    <div className="space-y-6">
      <ActionLink href="/teacher/assessments" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to assessments
      </ActionLink>

      <PageHeader
        eyebrow="Teacher · Edit Assessment"
        title={`Assessment ${assessmentId.slice(0, 12)}`}
        description="Assessment authoring is handled via Practical Coding Problems."
      />

      <EmptyState
        icon={ClipboardCheck}
        title="Assessment not found"
        description="Author coding challenges and debugging tasks in Practical Problems."
        action={
          <ActionLink href="/teacher/problems" variant="primary" size="sm">
            Go to Problems
          </ActionLink>
        }
      />
    </div>
  );
}
