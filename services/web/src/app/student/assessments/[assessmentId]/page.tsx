"use client";

import { ActionLink, EmptyState, PageHeader } from "@/components/ui/surface";
import { ArrowLeft, ClipboardCheck } from "lucide-react";
import { useParams } from "next/navigation";

export default function StudentAssessmentDetailPage() {
  const params = useParams<{ assessmentId: string }>();
  const assessmentId = params?.assessmentId || "";

  return (
    <div className="space-y-6">
      <ActionLink href="/student/assessments" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to assessments
      </ActionLink>

      <PageHeader
        eyebrow="Assessment overview"
        title={`Assessment ${assessmentId.slice(0, 12)}`}
        description="Timed assessments are not currently published in this workspace."
      />

      <EmptyState
        icon={ClipboardCheck}
        title="Assessment unavailable"
        description="Practice live coding challenges in the sandbox while assessments are provisioned."
        action={
          <ActionLink href="/student/practice" variant="primary" size="sm">
            Open Coding Challenges
          </ActionLink>
        }
      />
    </div>
  );
}
