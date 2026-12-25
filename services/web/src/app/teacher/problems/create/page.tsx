"use client";

import { ProblemCreateForm } from "@/components/teacher-problem-studio";
import { ActionLink, Card, PageHeader } from "@/components/ui/surface";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";

export default function TeacherCreateProblemPage() {
  const router = useRouter();

  return (
    <div className="space-y-6">
      <ActionLink href="/teacher/problems" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to problems
      </ActionLink>

      <PageHeader
        eyebrow="Teacher · Create Problem"
        title="New practical challenge"
        description="Attach a coding challenge with starter code and acceptance checks to a lesson."
      />

      <Card>
        <ProblemCreateForm
          cancelHref="/teacher/problems"
          onCreated={() => router.push("/teacher/problems")}
        />
      </Card>
    </div>
  );
}
