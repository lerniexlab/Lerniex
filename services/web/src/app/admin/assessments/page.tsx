import { EmptyState, PageHeader } from "@/components/ui/surface";
import { ClipboardCheck } from "lucide-react";

export default function AdminAssessmentsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Assessments"
        title="Assessment governance"
        description="Monitor timed assessments, passing policies, and scheduling."
      />

      <EmptyState
        icon={ClipboardCheck}
        title="No assessment records"
        description="Practical coding problem submissions are tracked under Problem Bank and Reports."
      />
    </div>
  );
}
