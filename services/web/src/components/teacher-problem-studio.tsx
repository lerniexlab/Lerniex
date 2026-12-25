"use client";

import { CodeEditor } from "@/components/code-editor";
import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Dropdown, type DropdownOption } from "@/components/ui/dropdown";
import { Input, Textarea } from "@/components/ui/input";
import { Notice } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { problemBodySchema, problemUpdateSchema } from "@lerniex/schemas";
import { Check, Code2, LoaderCircle, Plus, RotateCcw } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";

export type ProblemType = "debugging" | "feature" | "testing" | "code_review" | "project_task";
export type ProblemDifficulty = "beginner" | "intermediate" | "advanced";

export type TeacherProblemRow = {
  id: string;
  lessonId?: string;
  title: string;
  description: string;
  type: ProblemType | string;
  difficulty: ProblemDifficulty | string;
  starterCode?: unknown;
  testConfig?: unknown;
  lessonTitle?: string | null;
  courseTitle?: string | null;
};

type LessonOption = {
  lessonId: string;
  title: string;
  courseTitle?: string;
};

const DEFAULT_STARTER_CODE = `export function solve(input: string): string {\n  return input.trim();\n}\n`;

export const PROBLEM_TYPE_OPTIONS: DropdownOption[] = [
  { value: "debugging", label: "Bug Fix" },
  { value: "feature", label: "Feature" },
  { value: "testing", label: "Testing" },
  { value: "code_review", label: "Code Review" },
  { value: "project_task", label: "Project Task" },
];

const DIFFICULTIES: ReadonlyArray<{ value: ProblemDifficulty; label: string }> = [
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

export function formatProblemTypeLabel(type: string): string {
  const found = PROBLEM_TYPE_OPTIONS.find((opt) => opt.value === type);
  return found ? found.label : type.replace(/_/g, " ");
}

function serializeCriteria(testConfig: unknown): string {
  if (
    testConfig &&
    typeof testConfig === "object" &&
    "acceptanceCriteria" in testConfig &&
    Array.isArray((testConfig as { acceptanceCriteria?: unknown }).acceptanceCriteria)
  ) {
    return (testConfig as { acceptanceCriteria: unknown[] }).acceptanceCriteria
      .filter((item): item is string => typeof item === "string" && item.trim().length > 0)
      .join("\n");
  }
  return "";
}

function parseCriteriaText(raw: string): { acceptanceCriteria: string[] } | undefined {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  return lines.length > 0 ? { acceptanceCriteria: lines } : undefined;
}

function ProblemDetailsFields({
  showLessonPicker,
  lessons,
  loadingLessons,
  lessonId,
  setLessonId,
  title,
  setTitle,
  type,
  setType,
  difficulty,
  setDifficulty,
  description,
  setDescription,
  criteriaText,
  setCriteriaText,
  starterCode,
  setStarterCode,
}: {
  showLessonPicker?: boolean;
  lessons?: LessonOption[];
  loadingLessons?: boolean;
  lessonId?: string;
  setLessonId?: (v: string) => void;
  title: string;
  setTitle: (v: string) => void;
  type: ProblemType;
  setType: (v: ProblemType) => void;
  difficulty: ProblemDifficulty;
  setDifficulty: (v: ProblemDifficulty) => void;
  description: string;
  setDescription: (v: string) => void;
  criteriaText: string;
  setCriteriaText: (v: string) => void;
  starterCode: string;
  setStarterCode: (v: string) => void;
}) {
  const lessonOptions: DropdownOption[] = (lessons ?? []).map((lesson) => ({
    value: lesson.lessonId,
    label: lesson.courseTitle ? `${lesson.courseTitle} — ${lesson.title}` : lesson.title,
  }));

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <div className="space-y-3.5 lg:col-span-6">
        <div>
          <label
            htmlFor="prob-title"
            className="mb-1.5 block text-xs font-medium text-foreground/90"
          >
            Title
          </label>
          <Input
            id="prob-title"
            autoFocus
            required
            maxLength={200}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Fix sliding-window rate limiter"
            className="h-9"
          />
        </div>

        {showLessonPicker && setLessonId ? (
          <div>
            <label
              htmlFor="prob-lesson"
              className="mb-1.5 block text-xs font-medium text-foreground/90"
            >
              Lesson
            </label>
            {loadingLessons ? (
              <div className="flex h-9 items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 text-xs text-muted-foreground">
                <LoaderCircle className="h-3.5 w-3.5 animate-spin text-primary" />
                <span>Loading lessons…</span>
              </div>
            ) : lessonOptions.length > 0 ? (
              <Dropdown
                id="prob-lesson"
                value={lessonId}
                onValueChange={setLessonId}
                options={lessonOptions}
                placeholder="Select target lesson"
              />
            ) : (
              <Input
                id="prob-lesson"
                required
                value={lessonId ?? ""}
                onChange={(e) => setLessonId(e.target.value)}
                placeholder="Target lesson UUID"
                className="h-9 text-xs"
              />
            )}
          </div>
        ) : null}

        <div className="grid gap-3 sm:grid-cols-[140px_1fr] sm:items-end">
          <div>
            <label
              htmlFor="prob-type"
              className="mb-1.5 block text-xs font-medium text-foreground/90"
            >
              Type
            </label>
            <Dropdown
              id="prob-type"
              value={type}
              onValueChange={(value) => setType(value as ProblemType)}
              options={PROBLEM_TYPE_OPTIONS}
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-foreground/90">
              Difficulty
            </span>
            <div
              role="radiogroup"
              aria-label="Problem difficulty"
              className="grid h-9 grid-cols-3 gap-1 rounded-lg border border-border bg-muted/50 p-1"
            >
              {DIFFICULTIES.map((item) => {
                const active = difficulty === item.value;
                return (
                  <button
                    key={item.value}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    onClick={() => setDifficulty(item.value)}
                    className={`cursor-pointer rounded-md px-2 text-xs font-medium transition-all ${
                      active
                        ? "bg-surface text-foreground shadow-2xs ring-1 ring-border"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div>
          <label
            htmlFor="prob-desc"
            className="mb-1.5 block text-xs font-medium text-foreground/90"
          >
            Prompt
          </label>
          <Textarea
            id="prob-desc"
            required
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the bug or goal, edge cases, and expected output…"
            className="min-h-[82px] resize-y text-sm"
          />
        </div>

        <div>
          <label
            htmlFor="prob-criteria"
            className="mb-1.5 block text-xs font-medium text-foreground/90"
          >
            Acceptance checks <span className="text-muted-foreground">(one per line, optional)</span>
          </label>
          <Textarea
            id="prob-criteria"
            rows={2}
            value={criteriaText}
            onChange={(e) => setCriteriaText(e.target.value)}
            placeholder={"Handles empty input\nRuns in O(n) time"}
            className="min-h-[60px] resize-y font-mono text-xs"
          />
        </div>
      </div>

      <div className="flex flex-col lg:col-span-6">
        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground/90">
            <Code2 className="h-3.5 w-3.5 text-primary" />
            <span>Starter code · TypeScript</span>
          </span>
          <button
            type="button"
            onClick={() => setStarterCode(DEFAULT_STARTER_CODE)}
            className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-medium text-muted-foreground transition hover:text-foreground"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        <div className="overflow-hidden rounded-xl border border-border">
          <CodeEditor
            value={starterCode}
            onChange={setStarterCode}
            language="typescript"
            height="312px"
          />
        </div>
      </div>
    </div>
  );
}

export function ProblemCreateForm({
  onCreated,
  onCancel,
  cancelHref,
}: {
  onCreated: (problem: TeacherProblemRow) => void;
  onCancel?: () => void;
  cancelHref?: string;
}) {
  const [lessons, setLessons] = useState<LessonOption[]>([]);
  const [loadingLessons, setLoadingLessons] = useState(true);
  const [lessonId, setLessonId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [type, setType] = useState<ProblemType>("debugging");
  const [difficulty, setDifficulty] = useState<ProblemDifficulty>("intermediate");
  const [criteriaText, setCriteriaText] = useState("");
  const [starterCode, setStarterCode] = useState(DEFAULT_STARTER_CODE);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    httpClient
      .get<{ data: LessonOption[] }>("/api/learning/teacher/lessons")
      .then(({ data }) => {
        if (!active) return;
        const rows = Array.isArray(data) ? data : [];
        setLessons(rows);
        if (rows[0]?.lessonId) {
          setLessonId((prev) => prev || rows[0]!.lessonId);
        }
      })
      .catch(() => {
        if (active) setLessons([]);
      })
      .finally(() => {
        if (active) setLoadingLessons(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!lessonId.trim()) {
      setError("Create or select a lesson first to attach this problem.");
      return;
    }

    const parsed = problemBodySchema.safeParse({
      title: title.trim(),
      description: description.trim(),
      type,
      difficulty,
      starterCode,
      testConfig: parseCriteriaText(criteriaText),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please review the problem fields.");
      return;
    }

    setError("");
    setSubmitting(true);
    try {
      const { data } = await httpClient.post<{ data: TeacherProblemRow }>(
        `/api/practical/lessons/${lessonId.trim()}/problems`,
        parsed.data,
      );
      const selectedLesson = lessons.find((l) => l.lessonId === lessonId.trim());
      toast.success("Practical problem created!");
      onCreated({
        ...data,
        lessonTitle: selectedLesson?.title ?? null,
        courseTitle: selectedLesson?.courseTitle ?? null,
      });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not create problem.";
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <Notice tone="error">{error}</Notice> : null}

      <ProblemDetailsFields
        showLessonPicker
        lessons={lessons}
        loadingLessons={loadingLessons}
        lessonId={lessonId}
        setLessonId={setLessonId}
        title={title}
        setTitle={setTitle}
        type={type}
        setType={setType}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        description={description}
        setDescription={setDescription}
        criteriaText={criteriaText}
        setCriteriaText={setCriteriaText}
        starterCode={starterCode}
        setStarterCode={setStarterCode}
      />

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-3.5 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            className="!min-h-9 px-4 py-1.5 text-xs sm:text-sm"
            onClick={onCancel}
            disabled={submitting}
          >
            Cancel
          </Button>
        ) : cancelHref ? (
          <LinkButton
            href={cancelHref}
            variant="secondary"
            className="!min-h-9 px-4 py-1.5 text-xs sm:text-sm"
          >
            Cancel
          </LinkButton>
        ) : null}

        <Button
          variant="primary"
          type="submit"
          disabled={submitting || !title.trim() || !description.trim()}
          className="!min-h-9 gap-1.5 px-4 py-1.5 text-xs sm:text-sm"
        >
          {submitting ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          <span>{submitting ? "Creating…" : "Create problem"}</span>
        </Button>
      </div>
    </form>
  );
}

export function ProblemEditForm({
  problem,
  onUpdated,
  onCancel,
  cancelHref,
}: {
  problem: TeacherProblemRow;
  onUpdated: (updated: TeacherProblemRow) => void;
  onCancel?: () => void;
  cancelHref?: string;
}) {
  const [title, setTitle] = useState(problem.title || "");
  const [description, setDescription] = useState(problem.description || "");
  const [type, setType] = useState<ProblemType>(
    (problem.type as ProblemType) || "debugging",
  );
  const [difficulty, setDifficulty] = useState<ProblemDifficulty>(
    (problem.difficulty as ProblemDifficulty) || "intermediate",
  );
  const [criteriaText, setCriteriaText] = useState(serializeCriteria(problem.testConfig));
  const [starterCode, setStarterCode] = useState(
    typeof problem.starterCode === "string"
      ? problem.starterCode
      : problem.starterCode
        ? JSON.stringify(problem.starterCode, null, 2)
        : DEFAULT_STARTER_CODE,
  );
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = problemUpdateSchema.safeParse({
      title: title.trim(),
      description: description.trim(),
      type,
      difficulty,
      starterCode,
      testConfig: parseCriteriaText(criteriaText),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || "Please complete required fields.");
      return;
    }

    setError("");
    setSaving(true);
    try {
      const { data } = await httpClient.patch<{ data: TeacherProblemRow }>(
        `/api/practical/problems/${problem.id}`,
        parsed.data,
      );
      toast.success("Problem updated!");
      onUpdated({ ...problem, ...data });
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Could not save problem changes.";
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <Notice tone="error">{error}</Notice> : null}

      <ProblemDetailsFields
        title={title}
        setTitle={setTitle}
        type={type}
        setType={setType}
        difficulty={difficulty}
        setDifficulty={setDifficulty}
        description={description}
        setDescription={setDescription}
        criteriaText={criteriaText}
        setCriteriaText={setCriteriaText}
        starterCode={starterCode}
        setStarterCode={setStarterCode}
      />

      <div className="flex flex-col-reverse gap-2 border-t border-border pt-3.5 sm:flex-row sm:justify-end">
        {onCancel ? (
          <Button
            type="button"
            variant="secondary"
            className="!min-h-9 px-4 py-1.5 text-xs sm:text-sm"
            onClick={onCancel}
            disabled={saving}
          >
            Cancel
          </Button>
        ) : cancelHref ? (
          <LinkButton
            href={cancelHref}
            variant="secondary"
            className="!min-h-9 px-4 py-1.5 text-xs sm:text-sm"
          >
            Cancel
          </LinkButton>
        ) : null}

        <Button
          variant="primary"
          type="submit"
          disabled={saving || !title.trim() || !description.trim()}
          className="!min-h-9 gap-1.5 px-4 py-1.5 text-xs sm:text-sm"
        >
          {saving ? (
            <LoaderCircle className="h-4 w-4 animate-spin" />
          ) : (
            <Check className="h-4 w-4" />
          )}
          <span>{saving ? "Saving…" : "Save changes"}</span>
        </Button>
      </div>
    </form>
  );
}
