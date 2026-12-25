"use client";

import { EmptyState, PageHeader } from "@/components/ui/surface";
import { Megaphone } from "lucide-react";

export default function TeacherAnnouncementsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Teacher · Announcements"
        title="Course & cohort broadcasts"
        description="Share module updates, live review schedules, and challenge hints."
      />

      <EmptyState
        icon={Megaphone}
        title="No course announcements posted"
        description="Update lesson notes directly inside your Course Studio curriculum."
      />
    </div>
  );
}
