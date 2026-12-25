"use client";

import { ProblemSolver } from "@/components/problem-solver";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { ArrowLeft } from "lucide-react";
import { useParams } from "next/navigation";

export default function StudentProblemDetailPage() {
  const params = useParams<{ problemId: string }>();

  return (
    <div className="space-y-5">
      <LinkButton
        href="/student/practice"
        variant="secondary"
        className="!min-h-8 w-fit gap-1.5 px-3 py-1.5 text-xs"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        <span>Back to challenges</span>
      </LinkButton>
      <ProblemSolver identifier={params?.problemId || ""} />
    </div>
  );
}
