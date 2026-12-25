import { EmptyState, PageHeader } from "@/components/ui/surface";
import { Users } from "lucide-react";

export default function AdminClassroomsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Classrooms"
        title="Cohort directory"
        description="Inspect active instructor classrooms and cohort capacities."
      />

      <EmptyState
        icon={Users}
        title="No classroom cohorts configured"
        description="Manage courses, teachers, and learners via the main Admin console."
      />
    </div>
  );
}
