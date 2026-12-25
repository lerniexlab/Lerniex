"use client";

import { EmptyState, PageHeader } from "@/components/ui/surface";
import { Megaphone } from "lucide-react";

export default function AdminAnnouncementsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Announcements"
        title="Platform-wide broadcasts"
        description="Publish release notes, maintenance windows, and system alerts."
      />

      <EmptyState
        icon={Megaphone}
        title="No active announcements"
        description="Platform broadcasts will appear here once notification delivery is enabled."
      />
    </div>
  );
}
