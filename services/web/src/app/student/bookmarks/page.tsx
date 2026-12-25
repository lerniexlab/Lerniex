"use client";

import { LinkButton } from "@/components/ui/buttons/link-button";
import { EmptyState, PageHeader } from "@/components/ui/surface";
import { Bookmark } from "lucide-react";

export default function StudentBookmarksPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student · Bookmarks"
        title="Saved lessons & challenges"
        description="Quickly jump back to courses, lessons, and problems you pinned."
      />

      <EmptyState
        icon={Bookmark}
        title="No bookmarks saved"
        description="Explore courses or coding challenges to continue your active study tracks."
        action={
          <div className="flex flex-wrap gap-2">
            <LinkButton
              href="/courses"
              variant="primary"
              className="!min-h-8 px-3.5 py-1.5 text-xs"
            >
              Browse Courses
            </LinkButton>
            <LinkButton
              href="/student/practice"
              variant="secondary"
              className="!min-h-8 px-3.5 py-1.5 text-xs"
            >
              Coding Challenges
            </LinkButton>
          </div>
        }
      />
    </div>
  );
}
