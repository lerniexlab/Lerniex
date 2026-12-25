"use client";

import { StudioModal } from "@/components/teacher-course-studio";
import {
  formatProblemTypeLabel,
  ProblemCreateForm,
  ProblemEditForm,
  type TeacherProblemRow,
} from "@/components/teacher-problem-studio";
import { Button } from "@/components/ui/buttons/button";
import { Chip } from "@/components/ui/chip";
import { Input } from "@/components/ui/input";
import {
  Card,
  EmptyState,
  LoadingState,
  Notice,
  PageHeader,
} from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { Code2, PencilLine, Plus, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

export default function TeacherProblemsPage() {
  const [problems, setProblems] = useState<TeacherProblemRow[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState<TeacherProblemRow | null>(null);

  useEffect(() => {
    let active = true;
    httpClient
      .get<{ data: TeacherProblemRow[] }>("/api/practical/teacher/problems")
      .then(({ data }) => {
        if (active) {
          setProblems(Array.isArray(data) ? data : []);
          setError(null);
        }
      })
      .catch((cause) => {
        if (active) {
          setProblems([]);
          setError(cause instanceof Error ? cause.message : "Could not load your problems.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const visibleProblems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? problems.filter((p) =>
          `${p.title} ${p.description} ${p.type} ${p.difficulty} ${p.courseTitle ?? ""} ${p.lessonTitle ?? ""}`
            .toLowerCase()
            .includes(q),
        )
      : problems;
  }, [problems, query]);

  return (
    <>
      <div className="space-y-6">
        <PageHeader
          eyebrow="Teacher · Problems"
          title="Practical coding problems"
          description="Author debugging scenarios, feature tasks, and test suites attached to your lessons."
          actions={
            <Button
              type="button"
              variant="primary"
              className="!min-h-9 gap-1.5 px-4 py-2 text-xs sm:text-sm"
              onClick={() => setCreateOpen(true)}
            >
              <Plus className="h-4 w-4" />
              <span>Create problem</span>
            </Button>
          }
        />

        {problems.length > 0 ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label htmlFor="teacher-problems-search" className="relative block w-full max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                id="teacher-problems-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search challenges by title or topic…"
                className="pl-9 pr-9"
              />
              {query ? (
                <button
                  type="button"
                  aria-label="Clear search"
                  data-tooltip="Clear search"
                  data-tooltip-pos="top"
                  onClick={() => setQuery("")}
                  className="absolute right-2.5 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
            </label>

            <Chip size="sm">
              {visibleProblems.length}{" "}
              {visibleProblems.length === 1 ? "Problem" : "Problems"}
            </Chip>
          </div>
        ) : null}

        {error ? <Notice tone="error">{error}</Notice> : null}

        {loading ? (
          <LoadingState label="Loading authored problems…" />
        ) : problems.length === 0 ? (
          <EmptyState
            icon={Code2}
            title="No practical problems created yet"
            description="Attach your first coding challenge or debugging scenario to a lesson."
            action={
              <Button
                type="button"
                variant="primary"
                className="!min-h-8 gap-1.5 px-3.5 py-1.5 text-xs"
                onClick={() => setCreateOpen(true)}
              >
                <Plus className="h-4 w-4" />
                <span>Create problem</span>
              </Button>
            }
          />
        ) : visibleProblems.length === 0 ? (
          <EmptyState
            icon={Code2}
            title="No matching problems"
            description={`Nothing matched “${query}”. Try another keyword.`}
          />
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {visibleProblems.map((problem) => (
              <Card key={problem.id} className="flex flex-col justify-between gap-4 p-4">
                <div>
                  <div className="mb-2.5 flex flex-wrap items-center gap-1.5">
                    <Chip size="sm" tone="primary" className="capitalize">
                      {problem.difficulty}
                    </Chip>
                    <Chip size="sm" tone="neutral">
                      {formatProblemTypeLabel(problem.type)}
                    </Chip>
                  </div>
                  <h2 className="line-clamp-1 text-base font-semibold">{problem.title}</h2>
                  <p className="mt-1.5 line-clamp-2 text-xs leading-5 text-muted-foreground sm:text-sm">
                    {problem.description}
                  </p>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-border pt-3">
                  <span className="flex min-w-0 items-center gap-1.5 truncate text-xs text-muted-foreground">
                    <Code2 className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">
                      {problem.courseTitle || problem.lessonTitle || "Practical lab"}
                    </span>
                  </span>
                  <Button
                    type="button"
                    variant="secondary"
                    className="!min-h-8 shrink-0 gap-1.5 px-3 py-1 text-xs"
                    onClick={() => setEditingProblem(problem)}
                  >
                    <PencilLine className="h-3.5 w-3.5" />
                    <span>Edit</span>
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      <StudioModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        size="lg"
        title="Create coding problem"
        description="Attach a coding or debugging task with starter code to a lesson."
      >
        <ProblemCreateForm
          onCancel={() => setCreateOpen(false)}
          onCreated={(created) => {
            setProblems((prev) => [created, ...prev]);
            setCreateOpen(false);
          }}
        />
      </StudioModal>

      <StudioModal
        open={Boolean(editingProblem)}
        onClose={() => setEditingProblem(null)}
        size="lg"
        title={editingProblem?.title || "Edit coding problem"}
        description="Update prompt instructions, acceptance checks, difficulty, and starter code."
      >
        {editingProblem ? (
          <ProblemEditForm
            key={editingProblem.id}
            problem={editingProblem}
            onCancel={() => setEditingProblem(null)}
            onUpdated={(updated) => {
              setProblems((prev) =>
                prev.map((item) => (item.id === updated.id ? updated : item)),
              );
              setEditingProblem(null);
            }}
          />
        ) : null}
      </StudioModal>
    </>
  );
}
