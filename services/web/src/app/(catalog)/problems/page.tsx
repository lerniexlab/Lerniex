"use client";

import { Button } from "@/components/ui/buttons/button";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Dropdown, type DropdownOption } from "@/components/ui/dropdown";
import { Input } from "@/components/ui/input";
import { EmptyState, LoadingState, Notice } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import type { ProblemSummary } from "@/lib/sample-data";
import { ArrowUpRight, Code2, Search, Terminal, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const DIFFICULTY_FILTERS = ["all", "beginner", "intermediate", "advanced"] as const;
type DifficultyFilter = (typeof DIFFICULTY_FILTERS)[number];

const TYPE_OPTIONS: DropdownOption[] = [
  { value: "all", label: "All types" },
  { value: "debugging", label: "Bug Fix" },
  { value: "feature", label: "Feature" },
  { value: "testing", label: "Testing" },
  { value: "code_review", label: "Code Review" },
  { value: "project_task", label: "Project Task" },
];

type ApiProblem = {
  id: string;
  lessonId?: string;
  title: string;
  description: string;
  type: ProblemSummary["type"];
  difficulty: ProblemSummary["difficulty"];
  courseTitle?: string;
  lessonTitle?: string;
};

export default function ProblemsListPage() {
  const [problems, setProblems] = useState<ApiProblem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [difficulty, setDifficulty] = useState<DifficultyFilter>("all");
  const [type, setType] = useState("all");

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    httpClient
      .get<{ data: ApiProblem[] }>("/api/practical/problems", {
        query: {
          search: search.trim() || undefined,
          type: type !== "all" ? type : undefined,
          difficulty: difficulty !== "all" ? difficulty : undefined,
        },
      })
      .then(({ data }) => {
        if (!active) return;
        setProblems(Array.isArray(data) ? data : []);
      })
      .catch((cause) => {
        if (!active) return;
        setProblems([]);
        setError(cause instanceof Error ? cause.message : "Could not load coding challenges.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [search, difficulty, type]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return problems.filter((p) => {
      const matchesSearch =
        !q ||
        `${p.title} ${p.description} ${p.courseTitle ?? ""} ${p.lessonTitle ?? ""}`
          .toLowerCase()
          .includes(q);
      const matchesDiff = difficulty === "all" || p.difficulty === difficulty;
      const matchesType = type === "all" || p.type === type;
      return matchesSearch && matchesDiff && matchesType;
    });
  }, [problems, search, difficulty, type]);

  const resetFilters = () => {
    setSearch("");
    setDifficulty("all");
    setType("all");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <h1 className="sr-only">Engineering Problem Bank</h1>

      <div className="mb-7 flex flex-col gap-3 rounded-2xl border border-border bg-surface/80 p-3 shadow-xs lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <label htmlFor="problem-search" className="relative block w-full sm:w-64">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="problem-search"
              placeholder="Search challenges…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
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
            aria-label="Filter by difficulty"
            className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-muted/50 p-1"
          >
            {DIFFICULTY_FILTERS.map((level) => {
              const active = difficulty === level;
              return (
                <button
                  key={level}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setDifficulty(level)}
                  className={`cursor-pointer rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                    active
                      ? "bg-surface font-semibold text-primary shadow-xs ring-1 ring-primary/25"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {level === "all" ? "All" : level}
                </button>
              );
            })}
          </div>

          <Dropdown
            aria-label="Filter by challenge type"
            value={type}
            onValueChange={setType}
            options={TYPE_OPTIONS}
            className="w-full sm:w-44"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">
          <Chip size="sm">
            {filtered.length} {filtered.length === 1 ? "Challenge" : "Challenges"}
          </Chip>
          <LinkButton
            href="/student/practice"
            variant="secondary"
            className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
          >
            <span>Coding Challenges</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </LinkButton>
        </div>
      </div>

      {error ? (
        <Notice tone="error" className="mb-6">
          {error}
        </Notice>
      ) : null}

      {loading ? (
        <LoadingState label="Loading challenges…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Terminal}
          title={problems.length === 0 ? "No challenges published yet" : "No matching problems"}
          description={
            problems.length === 0
              ? "Instructors can author coding and debugging challenges in Teacher Studio."
              : "Adjust your search or filters to see available engineering challenges."
          }
          action={
            search || difficulty !== "all" || type !== "all" ? (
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
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((problem, idx) => (
            <article
              key={problem.id}
              className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md"
            >
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-semibold tracking-[0.08em] text-muted-foreground">
                    <span className="text-primary">{String(idx + 1).padStart(2, "0")}</span>
                    {problem.courseTitle ? <span> · {problem.courseTitle}</span> : null}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <Chip size="sm" tone="primary">
                      {problem.difficulty}
                    </Chip>
                    <Chip size="sm">{problem.type.replace("_", " ")}</Chip>
                  </div>
                </div>

                <h2 className="text-[17px] font-semibold leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                  {problem.title}
                </h2>
                <p className="mt-2 line-clamp-3 text-sm leading-6 text-muted-foreground">
                  {problem.description}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between gap-3 border-t border-border pt-3.5">
                <span className="truncate font-mono text-[11px] text-muted-foreground">
                  {problem.lessonTitle || "Practical Challenge"}
                </span>
                <LinkButton
                  href={`/problems/${problem.id}`}
                  variant="primary"
                  className="!min-h-8 shrink-0 gap-1.5 px-3.5 py-1.5 text-xs"
                >
                  <Code2 className="h-3.5 w-3.5" />
                  <span>Solve</span>
                </LinkButton>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
