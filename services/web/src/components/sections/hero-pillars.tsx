"use client";

import { ArrowUpRight, BookOpen, Layers3, Sparkles, Terminal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type PillarId = "student" | "teacher" | "coder" | "campus";

export function HeroPillars() {
  const [hovered, setHovered] = useState<PillarId | null>(null);

  return (
    <div className="mx-auto w-full max-w-xl lg:col-span-6 lg:max-w-none">
      <div className="relative">
        {/* Ambient Center Halo */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute left-1/2 top-1/2 z-0 h-[78px] w-[78px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--primary)_20%,transparent),transparent_70%)] transition-opacity duration-300 sm:h-[144px] sm:w-[144px] ${
            hovered ? "opacity-100" : "opacity-75"
          }`}
        />

        {/* Central Official Lerniex Logo Medallion */}
        <div
          className={`pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center overflow-hidden rounded-full border bg-[#eceae6] shadow-xl transition-all duration-300 sm:h-[96px] sm:w-[96px] ${
            hovered
              ? "scale-[1.04] border-primary/50 ring-4 ring-primary/15"
              : "border-border ring-1 ring-primary/25"
          }`}
        >
          <img
            src="/lernix/android-chrome-192x192.png"
            alt="Lerniex Official Logo"
            className="h-full w-full scale-[1.32] object-cover"
          />
        </div>

        <div className="grid auto-rows-fr grid-cols-2 gap-2.5 sm:gap-3.5">
          {/* 01 Top-Left: Students — Courses & Exams */}
          <Link
            href="/courses"
            onMouseEnter={() => setHovered("student")}
            onMouseLeave={() => setHovered(null)}
            className="quadrant-cut-tl group relative grid min-h-[142px] grid-cols-[auto_1fr] grid-rows-[auto_1fr] items-stretch gap-x-2 gap-y-4 overflow-hidden rounded-lg bg-surface p-3.5 pb-4 pr-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:min-h-[172px] sm:gap-x-3 sm:gap-y-6 sm:rounded-xl sm:p-5 sm:pb-7 sm:pr-12 xl:min-h-[184px] xl:p-6 xl:pb-8 xl:pr-14"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] border border-border transition-colors duration-200 group-hover:border-primary/50"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[33px] -right-[33px] h-[58px] w-[58px] rounded-full border border-border transition-colors duration-200 group-hover:border-primary/50 sm:-bottom-[63px] sm:-right-[63px] sm:h-[114px] sm:w-[114px]"
            />
            <span className="relative col-start-1 row-start-1 flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground sm:h-10 sm:w-10">
              <BookOpen className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <span className="relative col-start-2 row-start-1 inline-flex items-center gap-1 self-center justify-self-end font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors group-hover:text-primary sm:gap-1.5 sm:text-[10.5px]">
              <span className="sm:hidden">01</span>
              <span className="hidden sm:inline">01 · Students</span>
              <ArrowUpRight className="h-3 w-3 opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
            </span>
            <div className="relative col-span-2 col-start-1 row-start-2 min-w-0 self-end">
              <p className="mb-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-primary sm:hidden">
                Students
              </p>
              <h2 className="font-display text-[13.5px] font-medium leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-base xl:text-[17px]">
                Courses &amp; Exams
              </h2>
              <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground sm:mt-1 sm:text-xs sm:leading-5">
                Guided tracks &amp; checkpoints
              </p>
            </div>
          </Link>

          {/* 02 Top-Right: Teachers — Lesson Studio */}
          <Link
            href="/editor"
            onMouseEnter={() => setHovered("teacher")}
            onMouseLeave={() => setHovered(null)}
            className="quadrant-cut-tr group relative grid min-h-[142px] grid-cols-[1fr_auto] grid-rows-[auto_1fr] items-stretch gap-x-2 gap-y-4 overflow-hidden rounded-lg bg-surface p-3.5 pb-4 pl-7 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:min-h-[172px] sm:gap-x-3 sm:gap-y-6 sm:rounded-xl sm:p-5 sm:pb-7 sm:pl-12 xl:min-h-[184px] xl:p-6 xl:pb-8 xl:pl-14"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] border border-border transition-colors duration-200 group-hover:border-primary/50"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-[33px] -left-[33px] h-[58px] w-[58px] rounded-full border border-border transition-colors duration-200 group-hover:border-primary/50 sm:-bottom-[63px] sm:-left-[63px] sm:h-[114px] sm:w-[114px]"
            />
            <span className="relative col-start-1 row-start-1 inline-flex items-center gap-1 self-center justify-self-start font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors group-hover:text-primary sm:gap-1.5 sm:text-[10.5px]">
              <ArrowUpRight className="h-3 w-3 opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
              <span className="sm:hidden">02</span>
              <span className="hidden sm:inline">02 · Teachers</span>
            </span>
            <span className="relative col-start-2 row-start-1 flex h-8 w-8 items-center justify-center justify-self-end rounded-lg bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground sm:h-10 sm:w-10">
              <Layers3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <div className="relative col-span-2 col-start-1 row-start-2 min-w-0 self-end text-right">
              <p className="mb-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-primary sm:hidden">
                Teachers
              </p>
              <h2 className="font-display text-[13.5px] font-medium leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-base xl:text-[17px]">
                Lesson Studio
              </h2>
              <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground sm:mt-1 sm:text-xs sm:leading-5">
                Living blocks &amp; rubrics
              </p>
            </div>
          </Link>

          {/* 03 Bottom-Left: Coders — Coding Labs */}
          <Link
            href="/problems"
            onMouseEnter={() => setHovered("coder")}
            onMouseLeave={() => setHovered(null)}
            className="quadrant-cut-bl group relative grid min-h-[142px] grid-cols-[auto_1fr] grid-rows-[1fr_auto] items-stretch gap-x-2 gap-y-4 overflow-hidden rounded-lg bg-surface p-3.5 pr-7 pt-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:min-h-[172px] sm:gap-x-3 sm:gap-y-6 sm:rounded-xl sm:p-5 sm:pr-12 sm:pt-7 xl:min-h-[184px] xl:p-6 xl:pr-14 xl:pt-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] border border-border transition-colors duration-200 group-hover:border-primary/50"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-[33px] -top-[33px] h-[58px] w-[58px] rounded-full border border-border transition-colors duration-200 group-hover:border-primary/50 sm:-right-[63px] sm:-top-[63px] sm:h-[114px] sm:w-[114px]"
            />
            <div className="relative col-span-2 col-start-1 row-start-1 min-w-0 self-start">
              <p className="mb-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-primary sm:hidden">
                Coders
              </p>
              <h2 className="font-display text-[13.5px] font-medium leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-base xl:text-[17px]">
                Coding Labs
              </h2>
              <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground sm:mt-1 sm:text-xs sm:leading-5">
                9+ runtimes &amp; debugging
              </p>
            </div>
            <span className="relative col-start-1 row-start-2 flex h-8 w-8 items-center justify-center self-end rounded-lg bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground sm:h-10 sm:w-10">
              <Terminal className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <span className="relative col-start-2 row-start-2 inline-flex items-center gap-1 self-center justify-self-end font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors group-hover:text-primary sm:gap-1.5 sm:text-[10.5px]">
              <span className="sm:hidden">03</span>
              <span className="hidden sm:inline">03 · Coders</span>
              <ArrowUpRight className="h-3 w-3 opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
            </span>
          </Link>

          {/* 04 Bottom-Right: Campus — Cohort Outcomes */}
          <Link
            href="/courses"
            onMouseEnter={() => setHovered("campus")}
            onMouseLeave={() => setHovered(null)}
            className="quadrant-cut-br group relative grid min-h-[142px] grid-cols-[1fr_auto] grid-rows-[1fr_auto] items-stretch gap-x-2 gap-y-4 overflow-hidden rounded-lg bg-surface p-3.5 pl-7 pt-4 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg sm:min-h-[172px] sm:gap-x-3 sm:gap-y-6 sm:rounded-xl sm:p-5 sm:pl-12 sm:pt-7 xl:min-h-[184px] xl:p-6 xl:pl-14 xl:pt-8"
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-[inherit] border border-border transition-colors duration-200 group-hover:border-primary/50"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -left-[33px] -top-[33px] h-[58px] w-[58px] rounded-full border border-border transition-colors duration-200 group-hover:border-primary/50 sm:-left-[63px] sm:-top-[63px] sm:h-[114px] sm:w-[114px]"
            />
            <div className="relative col-span-2 col-start-1 row-start-1 min-w-0 self-start text-right">
              <p className="mb-0.5 font-mono text-[9.5px] font-semibold uppercase tracking-[0.14em] text-primary sm:hidden">
                Campus
              </p>
              <h2 className="font-display text-[13.5px] font-medium leading-tight tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-base xl:text-[17px]">
                Cohort Outcomes
              </h2>
              <p className="mt-0.5 text-[11px] leading-4 text-muted-foreground sm:mt-1 sm:text-xs sm:leading-5">
                Verified class progress
              </p>
            </div>
            <span className="relative col-start-1 row-start-2 inline-flex items-center gap-1 self-center justify-self-start font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground transition-colors group-hover:text-primary sm:gap-1.5 sm:text-[10.5px]">
              <ArrowUpRight className="h-3 w-3 opacity-0 transition-all duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:opacity-100" />
              <span className="sm:hidden">04</span>
              <span className="hidden sm:inline">04 · Campus</span>
            </span>
            <span className="relative col-start-2 row-start-2 flex h-8 w-8 items-center justify-center self-end justify-self-end rounded-lg bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground sm:h-10 sm:w-10">
              <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
