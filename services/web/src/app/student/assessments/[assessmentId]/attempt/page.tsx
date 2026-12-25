"use client";

import { CodeEditor } from "@/components/code-editor";
import { Button } from "@/components/ui/buttons/button";
import { ActionLink, Badge, Card, Notice, PageHeader } from "@/components/ui/surface";
import { ArrowLeft, CheckCircle2, Clock3, Send } from "lucide-react";
import { useParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

export default function StudentAssessmentAttemptPage() {
  const params = useParams<{ assessmentId: string }>();
  const [selected, setSelected] = useState<number | null>(null);
  const [code, setCode] = useState(
    `export function isIdempotent(key: string, seen: Set<string>): boolean {\n  if (seen.has(key)) return false;\n  seen.add(key);\n  return true;\n}\n`,
  );
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = () => {
    setSubmitted(true);
    toast.success("Assessment attempt recorded!");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ActionLink href={`/student/assessments/${params?.assessmentId}`} variant="framed" size="sm">
          <ArrowLeft className="h-3.5 w-3.5" />
          Exit attempt
        </ActionLink>
        <Badge tone="warning">
          <Clock3 className="h-3.5 w-3.5" />
          44:12 remaining
        </Badge>
      </div>

      <PageHeader
        eyebrow="Live assessment"
        title="Checkpoint Attempt"
        description="Complete both concept and implementation sections below."
      />

      {submitted ? (
        <Notice tone="success">
          Attempt submitted! Check your score summary under Student Results.
        </Notice>
      ) : null}

      <Card className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Question 1 of 2 · Concept</p>
        <h2 className="text-base font-semibold">
          Why should refresh tokens be rotated and hashed in persistent storage?
        </h2>
        <div className="space-y-2">
          {[
            "To detect token replay attempts and protect against database leaks",
            "To skip TLS encryption on localhost",
            "To allow infinite unsigned JWT lifetimes",
          ].map((option, idx) => (
            <button
              key={option}
              type="button"
              onClick={() => setSelected(idx)}
              className={`flex w-full cursor-pointer items-center gap-3 rounded-xl border p-3.5 text-left text-sm transition ${
                selected === idx
                  ? "border-primary bg-primary/10 font-medium text-foreground"
                  : "border-border bg-background hover:bg-muted"
              }`}
            >
              <CheckCircle2
                className={`h-4 w-4 shrink-0 ${selected === idx ? "text-primary" : "text-muted-foreground"}`}
              />
              <span>{option}</span>
            </button>
          ))}
        </div>
      </Card>

      <Card className="space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Question 2 of 2 · Code</p>
        <h2 className="text-base font-semibold">Implement idempotency key tracking</h2>
        <CodeEditor value={code} onChange={setCode} language="typescript" height="220px" />
        <div className="flex justify-end">
          <Button variant="primary" onClick={handleSubmit} disabled={submitted}>
            <Send className="h-4 w-4" />
            {submitted ? "Attempt submitted" : "Submit assessment"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
