"use client";

import { ProblemSolver } from "@/components/problem-solver";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";

export default function PublicProblemDetailPage() {
  const params = useParams<{ slug: string }>();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <LinkButton
          href="/problems"
          variant="secondary"
          className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>All problems</span>
        </LinkButton>
      </div>
      <ProblemSolver identifier={params?.slug || ""} />
    </div>
  );
}
