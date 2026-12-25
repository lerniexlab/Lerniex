"use client";

import { CodeEditor, type EditorLanguage } from "@/components/code-editor";
import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Dropdown, type DropdownOption } from "@/components/ui/dropdown";
import { Card, EmptyState, Notice } from "@/components/ui/surface";
import { HttpError, httpClient } from "@/lib/http-client";
import type { ProblemSummary } from "@/lib/sample-data";
import { runCodeSchema, submissionBodySchema } from "@lerniex/schemas";
import { CheckCircle2, LoaderCircle, Play, RotateCcw, Send, Terminal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";

type ApiProblem = {
  id: string;
  lessonId?: string;
  title: string;
  description: string;
  type: ProblemSummary["type"];
  difficulty: ProblemSummary["difficulty"];
  starterCode?: unknown;
  testConfig?: unknown;
  courseTitle?: string;
  lessonTitle?: string;
};

type LoadedProblem = {
  id: string;
  title: string;
  description: string;
  type: ProblemSummary["type"];
  difficulty: ProblemSummary["difficulty"];
  starterCode: string;
  acceptanceCriteria: string[];
  courseTitle?: string;
  lessonTitle?: string;
};

const TYPE_LABELS: Record<ProblemSummary["type"], string> = {
  debugging: "Bug Fix",
  feature: "Feature",
  testing: "Testing",
  code_review: "Code Review",
  project_task: "Project Task",
};

const LANGUAGE_OPTIONS: DropdownOption[] = [
  { value: "typescript", label: "TypeScript" },
  { value: "javascript", label: "JavaScript" },
];

function extractAcceptanceCriteria(testConfig: unknown): string[] {
  if (
    testConfig &&
    typeof testConfig === "object" &&
    "acceptanceCriteria" in testConfig &&
    Array.isArray((testConfig as { acceptanceCriteria?: unknown }).acceptanceCriteria)
  ) {
    const items = (testConfig as { acceptanceCriteria: unknown[] }).acceptanceCriteria.filter(
      (item): item is string => typeof item === "string" && item.trim().length > 0,
    );
    if (items.length > 0) return items;
  }
  return [
    "Ensure all edge cases and type contracts pass cleanly.",
    "Avoid side effects and handle invalid inputs gracefully.",
  ];
}

export function ProblemSolver({ identifier }: { identifier: string }) {
  const router = useRouter();
  const [problem, setProblem] = useState<LoadedProblem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [language, setLanguage] = useState<EditorLanguage>("typescript");
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("Run your code to inspect output before submitting.");
  const [running, setRunning] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");

    httpClient
      .get<{ data: ApiProblem }>(`/api/practical/problems/${identifier}`)
      .then(({ data }) => {
        if (!active) return;
        const starter =
          typeof data.starterCode === "string"
            ? data.starterCode
            : data.starterCode
              ? JSON.stringify(data.starterCode, null, 2)
              : "// Write your solution\n";
        setProblem({
          id: data.id || identifier,
          title: data.title,
          description: data.description,
          type: data.type,
          difficulty: data.difficulty,
          starterCode: starter,
          acceptanceCriteria: extractAcceptanceCriteria(data.testConfig),
          courseTitle: data.courseTitle,
          lessonTitle: data.lessonTitle,
        });
        setCode(starter);
      })
      .catch((cause) => {
        if (!active) return;
        setProblem(null);
        setError(cause instanceof Error ? cause.message : "Could not load problem workspace.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [identifier]);

  const handleRun = async () => {
    const parsed = runCodeSchema.safeParse({ language, code });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid code input.");
      return;
    }
    setRunning(true);
    setOutput("Running code and checks…");
    try {
      const res = await httpClient.post<{
        data: { stdout?: string; result?: unknown };
      }>("/api/run-code", parsed.data);
      const data = res.data;
      const rendered =
        data?.stdout ||
        (data?.result !== undefined ? String(data.result) : "Execution finished with no stdout.");
      setOutput(rendered);
      toast.success("Run completed.");
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "Code execution failed.";
      setOutput(`Error: ${msg}`);
      toast.error(msg);
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = async () => {
    if (!problem) return;
    const parsed = submissionBodySchema.safeParse({ code, language });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Invalid submission.");
      return;
    }
    setSubmitting(true);
    setStatusMessage("");
    try {
      const res = await httpClient.post<{ data?: { id?: string; status?: string } }>(
        `/api/practical/problems/${problem.id}/submissions`,
        parsed.data,
      );
      const status = res.data?.status ?? "queued";
      setStatusMessage(`Solution submitted (status: ${status}).`);
      toast.success("Solution submitted!");
    } catch (cause) {
      if (cause instanceof HttpError && cause.status === 401) {
        toast.error("Please sign in to submit your solution.");
        router.push("/login");
      } else {
        const msg = cause instanceof Error ? cause.message : "Submission failed.";
        setStatusMessage(msg);
        toast.error(msg);
      }
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-muted-foreground">
        <LoaderCircle className="h-5 w-5 animate-spin text-primary" />
        Loading problem workspace…
      </div>
    );
  }

  if (!problem) {
    return (
      <EmptyState
        icon={Terminal}
        title="Challenge unavailable"
        description={error || "This coding challenge could not be found."}
        action={
          <LinkButton href="/problems" variant="primary" className="!min-h-8 px-3.5 py-1.5 text-xs">
            Browse challenges
          </LinkButton>
        }
      />
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left Problem Description */}
      <div className="space-y-5 lg:col-span-5">
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <Chip size="sm" tone="primary">
              {problem.difficulty}
            </Chip>
            <Chip size="sm">{TYPE_LABELS[problem.type]}</Chip>
            {problem.courseTitle ? <Chip size="sm">{problem.courseTitle}</Chip> : null}
          </div>

          <h1 className="text-2xl font-bold tracking-tight">{problem.title}</h1>
          <p className="text-sm leading-7 text-muted-foreground">{problem.description}</p>

          <div className="border-t border-border pt-4">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              Acceptance Criteria
            </h2>
            <ul className="space-y-2.5 text-sm">
              {problem.acceptanceCriteria.map((criterion) => (
                <li key={criterion} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{criterion}</span>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        {statusMessage ? <Notice tone="info">{statusMessage}</Notice> : null}
      </div>

      {/* Right Code Editor + Output Console */}
      <div className="space-y-4 lg:col-span-7">
        <Card className="overflow-hidden p-0">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border bg-muted/40 px-4 py-3">
            <div className="flex items-center gap-2">
              <Dropdown
                aria-label="Programming language"
                value={language}
                onValueChange={(next) => setLanguage(next as EditorLanguage)}
                options={LANGUAGE_OPTIONS}
                className="w-40"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="secondary"
                data-tooltip="Restore starter code"
                data-tooltip-pos="top"
                className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
                onClick={() => setCode(problem.starterCode)}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </Button>
              <Button
                type="button"
                variant="secondary"
                data-tooltip="Execute code and view output"
                data-tooltip-pos="top"
                className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
                onClick={handleRun}
                disabled={running}
              >
                <Play className="h-3.5 w-3.5" />
                {running ? "Running…" : "Run Code"}
              </Button>
              <Button
                type="button"
                variant="primary"
                data-tooltip="Submit solution for evaluation"
                data-tooltip-pos="top"
                className="!min-h-8 gap-1.5 px-3.5 py-1.5 text-xs"
                onClick={handleSubmit}
                disabled={submitting}
              >
                <Send className="h-3.5 w-3.5" />
                {submitting ? "Submitting…" : "Submit"}
              </Button>
            </div>
          </div>

          <CodeEditor
            value={code}
            onChange={setCode}
            language={language}
            height="360px"
            className="rounded-none border-0"
          />

          <div className="border-t border-border bg-muted/25 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
              <Terminal className="h-3.5 w-3.5 text-primary" />
              Execution Output
            </div>
            <pre className="max-h-40 overflow-auto rounded-lg border border-border bg-background p-3 font-mono text-xs text-foreground">
              {output}
            </pre>
          </div>
        </Card>
      </div>
    </div>
  );
}
