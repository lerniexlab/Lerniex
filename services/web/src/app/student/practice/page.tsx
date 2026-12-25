"use client";

import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Dropdown, type DropdownOption } from "@/components/ui/dropdown";
import { Input } from "@/components/ui/input";
import { EmptyState, LoadingState, Notice, PageHeader, StatCard } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import type { ProblemSummary } from "@/lib/sample-data";
import {
  Bug,
  Code2,
  FileCode2,
  Search,
  Terminal,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type TypeFilter = "all" | ProblemSummary["type"];

const TYPE_FILTERS: ReadonlyArray<{ id: TypeFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "debugging", label: "Bug Fixes" },
  { id: "feature", label: "Features" },
  { id: "testing", label: "Testing" },
  { id: "code_review", label: "Code Review" },
];

const DIFFICULTY_OPTIONS: DropdownOption[] = [
  { value: "all", label: "All levels" },
  { value: "beginner", label: "Beginner" },
  { value: "intermediate", label: "Intermediate" },
  { value: "advanced", label: "Advanced" },
];

const TYPE_LABELS: Record<ProblemSummary["type"], string> = {
  debugging: "Bug Fix",
  feature: "Feature",
  testing: "Testing",
  code_review: "Code Review",
  project_task: "Project Task",
};

type ApiProblemRow = {
  id: string;
  lessonId?: string;
  title: string;
  description: string;
  type: ProblemSummary["type"];
  difficulty: ProblemSummary["difficulty"];
  courseTitle?: string;
  lessonTitle?: string;
};

export default function StudentChallengesPage() {
  const [problems, setProblems] = useState<ApiProblemRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [difficulty, setDifficulty] = useState("all");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    httpClient
      .get<{ data: ApiProblemRow[] }>("/api/practical/problems")
      .then((res) => {
        if (!active) return;
        setProblems(Array.isArray(res.data) ? res.data : []);
      })
      .catch((cause) => {
        if (!active) return;
        setProblems([]);
        setError(cause instanceof Error ? cause.message : "Could not load challenges.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return problems.filter((problem) => {
      const matchesQuery =
        !query ||
        `${problem.title} ${problem.description} ${problem.courseTitle ?? ""} ${problem.lessonTitle ?? ""} ${TYPE_LABELS[problem.type]}`
          .toLowerCase()
          .includes(query);
      const matchesType = typeFilter === "all" || problem.type === typeFilter;
      const matchesDifficulty = difficulty === "all" || problem.difficulty === difficulty;
      return matchesQuery && matchesType && matchesDifficulty;
    });
  }, [problems, search, typeFilter, difficulty]);

  const bugFixCount = useMemo(
    () => problems.filter((item) => item.type === "debugging").length,
    [problems],
  );

  const courseCount = useMemo(
    () => new Set(problems.map((item) => item.courseTitle).filter(Boolean)).size,
    [problems],
  );

  const resetFilters = () => {
    setSearch("");
    setTypeFilter("all");
    setDifficulty("all");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student · Challenges"
        title="Coding & Bug Challenges"
        description="Diagnose broken logic, fix real engineering bugs, and write code to pass acceptance checks."
        actions={
          <LinkButton
            href="/student/submissions"
            variant="secondary"
            className="!min-h-9 gap-1.5 px-3.5 py-2 text-xs"
          >
            <FileCode2 className="h-3.5 w-3.5 text-primary" />
            <span>My Submissions</span>
          </LinkButton>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard
          label="Available Challenges"
          value={problems.length}
          hint="Ready to solve"
          icon={Code2}
          loading={loading}
        />
        <StatCard
          label="Bug Fix Challenges"
          value={bugFixCount}
          hint="Debug & patch broken code"
          icon={Bug}
          loading={loading}
        />
        <StatCard
          label="Courses Covered"
          value={courseCount}
          hint="Linked lesson modules"
          icon={Terminal}
          loading={loading}
        />
      </div>

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-surface/80 p-3 shadow-xs xl:flex-row xl:items-center xl:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <label htmlFor="student-challenge-search" className="relative block w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="student-challenge-search"
              placeholder="Search bug fixes or labs…"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="pl-9 pr-9"
            />
            {search ? (
              <button
                type="button"
                aria-label="Clear search"
                data-tooltip="Clear search"
                data-tooltip-pos="top"
                onClick={() => setSearch("")}
                className="absolute right-2.5 top-1/2 inline-flex h-5 w-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </label>

          <div
            role="group"
            aria-label="Filter by challenge type"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/50 p-1"
          >
            {TYPE_FILTERS.map((item) => {
              const active = typeFilter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setTypeFilter(item.id)}
                  className={`cursor-pointer rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? "bg-surface font-semibold text-primary shadow-xs ring-1 ring-primary/25"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 xl:justify-end">
          <Dropdown
            aria-label="Filter by difficulty"
            value={difficulty}
            onValueChange={setDifficulty}
            options={DIFFICULTY_OPTIONS}
            className="w-full sm:w-40"
          />
        </div>
      </div>

      {error ? <Notice tone="error">{error}</Notice> : null}

      {loading ? (
        <LoadingState label="Loading coding challenges…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Bug}
          title={problems.length === 0 ? "No challenges published yet" : "No matching challenges"}
          description={
            problems.length === 0
              ? "Instructors can publish coding and bug challenges linked to course lessons."
              : "Try clearing your filters or search query to see available challenges."
          }
          action={
            search || typeFilter !== "all" || difficulty !== "all" ? (
              <Button
                type="button"
                variant="secondary"
                className="!min-h-9 px-4 py-1.5 text-xs"
                onClick={resetFilters}
              >
                Reset filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((problem, idx) => {
            const isBugFix = problem.type === "debugging";
            return (
              <article
                key={problem.id}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-surface p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md"
              >
                <div className="space-y-3.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-muted-foreground">
                      <span className="text-primary">{String(idx + 1).padStart(2, "0")}</span>
                      {problem.courseTitle ? <span> · {problem.courseTitle}</span> : null}
                    </span>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Chip size="sm" tone={isBugFix ? "primary" : "neutral"}>
                        {TYPE_LABELS[problem.type]}
                      </Chip>
                      <Chip size="sm">{problem.difficulty}</Chip>
                    </div>
                  </div>

                  <div>
                    <h2 className="text-base font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                      {problem.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-3 text-sm leading-6 text-muted-foreground">
                      {problem.description}
                    </p>
                  </div>
                </div>

                <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-3.5">
                  <span className="truncate font-mono text-[11px] text-muted-foreground">
                    {problem.lessonTitle || "Practical Challenge"}
                  </span>
                  <LinkButton
                    href={`/student/problems/${problem.id}`}
                    variant="primary"
                    className="!min-h-8 shrink-0 gap-1.5 px-3.5 py-1.5 text-xs"
                  >
                    <Code2 className="h-3.5 w-3.5" />
                    <span>Write &amp; Solve</span>
                  </LinkButton>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
