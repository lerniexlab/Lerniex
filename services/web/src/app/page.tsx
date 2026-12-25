"use client";
// update after fix time , and featch cousese top from db and add on nav bar
import { Footer, Navbar } from "@/components/layout";
import { HeroPillars } from "@/components/sections/hero-pillars";
import { PlatformLoopShowcase } from "@/components/sections/platform-loop-showcase";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { PinnedHighlight } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import type { CourseSummary } from "@/lib/sample-data";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  Layers3,
  Sparkles,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function HomePage() {
  const [courses, setCourses] = useState<CourseSummary[]>([]);
  const [coursesLoaded, setCoursesLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    httpClient
      .get<{ data: CourseSummary[] }>("/api/learning/courses")
      .then(({ data }) => {
        if (active && Array.isArray(data)) {
          setCourses(data.slice(0, 3));
        }
      })
      .catch(() => {
        if (active) setCourses([]);
      })
      .finally(() => {
        if (active) setCoursesLoaded(true);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <main className="min-w-0 flex-1 overflow-x-clip">
        {/* ── 1. Left Editorial Hero + Right 4-Pillar Lerniex Centerpiece ── */}
        <section className="relative overflow-hidden">
          {/* Soft Dot-Matrix Backdrop + Ambient Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-45 [mask-image:radial-gradient(ellipse_at_center,black_38%,transparent_80%)] dark:opacity-65"
            style={{
              backgroundImage: "radial-gradient(var(--border) 1.25px, transparent 1.25px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/3 h-[380px] w-[560px] rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--primary)_12%,transparent),transparent_70%)] blur-3xl dark:bg-[radial-gradient(circle,color-mix(in_oklch,var(--primary)_16%,transparent),transparent_70%)]"
          />

          <div className="relative mx-auto max-w-7xl px-4 pb-10 pt-12 sm:px-6 sm:pb-14 sm:pt-16 lg:px-8 lg:pb-16 lg:pt-20">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Editorial Column */}
              <div className="mx-auto flex max-w-2xl flex-col items-center space-y-6 text-center py-20 lg:col-span-6 lg:mx-0 lg:max-w-none lg:items-start lg:text-left lg:py-0">
                <Chip>
                  <span className="flex h-4 w-4 shrink-0 items-center justify-center overflow-hidden rounded-[4px] border border-border bg-[#eceae6] sm:hidden">
                    <img
                      src="/lernix/android-chrome-192x192.png"
                      alt="Lerniex"
                      className="h-full w-full scale-[1.32] object-cover"
                    />
                  </span>
                  <span className="relative hidden h-2 w-2 sm:flex">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
                  <span>Lerniex · Campus Edition</span>
                </Chip>

                <h1 className="font-display text-[2.15rem] font-normal leading-[1.16] tracking-[-0.03em] text-foreground min-[400px]:text-[2.5rem] min-[480px]:text-[2.95rem] sm:text-[3.5rem] md:text-[3.85rem] lg:text-[3.15rem] xl:text-[4.25rem]">
                  <span className="block">Where theory turns</span>
                  <span className="mt-2.5 block sm:mt-2">
                    into live{" "}
                    <span className="group/word relative inline-block border border-primary/60 bg-primary/5 px-3 py-0.5 font-medium leading-[1.08] text-primary sm:px-4">
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-[4.5px] -top-[4.5px] h-2 w-2 border border-primary bg-background"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-[4.5px] -top-[4.5px] h-2 w-2 border border-primary bg-background"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-[4.5px] -left-[4.5px] h-2 w-2 border border-primary bg-background"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-[4.5px] -right-[4.5px] h-2 w-2 border border-primary bg-background"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-px right-[calc(100%+4px)] hidden h-px w-3 bg-primary/60 transition-all duration-300 group-hover/word:w-6 sm:block"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-px left-[calc(100%+4px)] hidden h-px w-3 bg-primary/60 transition-all duration-300 group-hover/word:w-6 sm:block"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-px right-[calc(100%+4px)] hidden h-px w-3 bg-primary/60 transition-all duration-300 group-hover/word:w-6 sm:block"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-px left-[calc(100%+4px)] hidden h-px w-3 bg-primary/60 transition-all duration-300 group-hover/word:w-6 sm:block"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-px bottom-[calc(100%+4px)] hidden h-3 w-px bg-primary/60 transition-all duration-300 group-hover/word:h-6 sm:block"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-px bottom-[calc(100%+4px)] hidden h-3 w-px bg-primary/60 transition-all duration-300 group-hover/word:h-6 sm:block"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-px top-[calc(100%+4px)] hidden h-3 w-px bg-primary/60 transition-all duration-300 group-hover/word:h-6 sm:block"
                      />
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-px top-[calc(100%+4px)] hidden h-3 w-px bg-primary/60 transition-all duration-300 group-hover/word:h-6 sm:block"
                      />
                      mastery.
                    </span>
                  </span>
                </h1>

                <p className="max-w-md text-[15px] leading-6 text-muted-foreground sm:max-w-xl sm:text-lg sm:leading-7 lg:max-w-lg">
                  Interactive courses, living block lessons, and browser-native code sandboxes—built
                  for students, teachers, and coders across modern campuses.
                </p>

                <div className="grid w-full max-w-sm grid-cols-2 gap-3.5 pt-3 sm:flex sm:w-auto sm:max-w-none sm:flex-wrap sm:items-center sm:justify-center sm:pt-2 lg:justify-start">
                  <LinkButton
                    variant="primary"
                    href="/register"
                    className="min-h-11 px-3.5 py-2.5 text-xs sm:min-h-12 sm:px-6 sm:py-3 sm:text-sm"
                  >
                    <Sparkles className="h-3.5 w-3.5 shrink-0 text-primary-foreground sm:h-4 sm:w-4" />
                    <span>Get Started</span>
                    <span className="hidden h-6 w-6 items-center justify-center rounded-md bg-primary-foreground/20 text-primary-foreground transition-transform group-hover:translate-x-0.5 sm:flex">
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </LinkButton>

                  <LinkButton
                    variant="framed"
                    href="/courses"
                    className="min-h-11 px-3.5 py-2.5 text-xs sm:min-h-12 sm:px-6 sm:py-3 sm:text-sm"
                  >
                    <span className="inline-flex items-center gap-1">
                      <span className="hidden sm:inline">Explore</span>
                      <span>Courses</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:h-4 sm:w-4" />
                  </LinkButton>
                </div>
              </div>

              {/* Right Column: Radial-Curve 4-Pillar Mosaic */}
              <HeroPillars />
            </div>
          </div>
        </section>

        {/* ── 2. Single-Container Hairline Matrix ─────────────────────────── */}
        <section className="mx-auto max-w-7xl px-4 pb-10 pt-2 sm:px-6 sm:py-12 lg:px-8">
          <div className="overflow-hidden rounded-2xl border border-border bg-border shadow-sm sm:rounded-3xl">
            <div className="grid grid-cols-2 gap-px lg:grid-cols-4">
              {[
                {
                  tag: "01",
                  icon: Terminal,
                  label: "Coders · Runtimes",
                  value: "9+ Languages",
                  mobileSpecs: "TS · Py · Rust · SQL",
                  specs: "C · C++ · Java · Rust · Go · Py · SQL · JS · TS",
                  href: "/problems",
                },
                {
                  tag: "02",
                  icon: CheckCircle2,
                  label: "Auto-Graded",
                  value: "Instant Check",
                  mobileSpecs: "Live test suites",
                  specs: "Automated test suites & benchmarks",
                  href: "/problems",
                },
                {
                  tag: "03",
                  icon: Layers3,
                  label: "Teachers · Author",
                  value: "Block Studio",
                  mobileSpecs: "Code & rubrics",
                  specs: "Code · Tables · Checklists · Rubrics",
                  href: "/editor",
                },
                {
                  tag: "04",
                  icon: GraduationCap,
                  label: "Students · Access",
                  value: "Zero Setup",
                  mobileSpecs: "Browser-native",
                  specs: "100% Browser-Native Courses",
                  href: "/courses",
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="group relative flex flex-col justify-between gap-3.5 bg-surface p-4 transition-colors duration-200 hover:bg-muted/55 sm:gap-4 sm:p-6 lg:p-7"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                    />
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10.5px] font-semibold tracking-[0.14em] text-primary sm:text-[11px]">
                        {item.tag}
                      </span>
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors duration-200 group-hover:bg-primary group-hover:text-primary-foreground sm:h-8 sm:w-8 sm:rounded-xl">
                        <Icon className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                      </span>
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.12em] text-muted-foreground sm:text-[11px]">
                        {item.label}
                      </p>
                      <p className="mt-1 font-display text-lg font-normal tracking-tight text-foreground transition-colors group-hover:text-primary sm:text-[1.65rem]">
                        {item.value}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-2 border-t border-border/60 pt-2.5 sm:border-t-0 sm:pt-0">
                      <p className="truncate font-mono text-[10px] tracking-wide text-muted-foreground sm:hidden">
                        {item.mobileSpecs}
                      </p>
                      <p className="hidden truncate font-mono text-[11px] leading-relaxed tracking-wide text-muted-foreground sm:block">
                        {item.specs}
                      </p>
                      <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── 3. Interactive Schematic Showcase: One Connected Campus Loop ──── */}
        <PlatformLoopShowcase />

        {/* ── 4. Single-Container Featured Campus Curriculum ──────────────── */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <Chip>
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Featured Courses</span>
              </Chip>
              <h2 className="mt-3 font-display text-3xl font-normal leading-tight tracking-tight sm:text-4xl lg:text-[2.65rem]">
                Ready for semester <PinnedHighlight>day one.</PinnedHighlight>
              </h2>
            </div>
            <LinkButton
              href="/courses"
              className="min-h-8 self-start px-3.5 py-1.5 text-xs sm:self-auto"
            >
              <span>All Courses</span>
              <ArrowRight className="h-3.5 w-3.5 text-primary" />
            </LinkButton>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-border shadow-sm sm:rounded-3xl">
            {!coursesLoaded ? (
              <div className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-3">
                {[0, 1, 2].map((skeleton) => (
                  <div key={skeleton} className="h-52 animate-pulse bg-surface p-6" />
                ))}
              </div>
            ) : courses.length === 0 ? (
              <div className="flex flex-col items-center justify-center gap-3 bg-surface px-6 py-12 text-center">
                <BookOpen className="h-8 w-8 text-primary/70" />
                <p className="text-base font-semibold text-foreground">
                  No published courses yet
                </p>
                <p className="max-w-md text-sm text-muted-foreground">
                  Publish courses in Teacher Studio to feature them live on the campus catalog.
                </p>
                <LinkButton href="/courses" variant="secondary" className="mt-1 min-h-8 px-4 py-1.5 text-xs">
                  Browse catalog
                </LinkButton>
              </div>
            ) : (
            <div className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-3">
              {courses.map((course, idx) => (
                <div
                  key={course.id}
                  className={`group relative flex flex-col justify-between gap-6 bg-surface p-5 transition-colors duration-200 hover:bg-muted/55 sm:p-6 lg:p-7 ${
                    courses.length % 2 === 1 && idx === courses.length - 1
                      ? "sm:col-span-2 lg:col-span-1"
                      : ""
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  />
                  <div>
                    <div className="mb-4 flex items-center justify-between text-xs text-muted-foreground">
                      <div className="flex items-center gap-2.5">
                        <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-primary">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="font-mono text-[11px] font-medium text-muted-foreground">
                          · {course.code || course.level || "Track"}
                        </span>
                      </div>
                      <span className="font-mono text-[11px]">
                        {course.duration || "Self-paced"}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-normal leading-snug tracking-tight text-foreground transition-colors group-hover:text-primary">
                      {course.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">
                      {course.description || "Structured interactive modules and practical labs."}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {course.lessonsCount ? `${course.lessonsCount} modules` : "Interactive"}
                    </span>
                    <LinkButton
                      variant="primary"
                      href={`/courses/${course.id}`}
                      className="min-h-8 px-3.5 py-1.5 text-xs"
                    >
                      <span>Explore</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </LinkButton>
                  </div>
                </div>
              ))}
            </div>
            )}
          </div>
        </section>

        {/* ── 5. Unified 4-Step Academic Flow ─────────────────────────────── */}
        <section className="mx-auto max-w-7xl px-4 pb-16 pt-12 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8">
          <div className="mb-8 flex flex-col justify-between gap-3 lg:flex-row lg:items-end">
            <div>
              <Chip>
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Academic Workflow</span>
              </Chip>
              <h2 className="mt-3 font-display text-3xl font-normal leading-tight tracking-tight sm:text-4xl lg:text-[2.65rem]">
                From enrollment to verified <PinnedHighlight>mastery.</PinnedHighlight>
              </h2>
            </div>
            <span className="font-mono text-xs text-muted-foreground">
              01 Enroll → 02 Learn → 03 Practice → 04 Graduate
            </span>
          </div>

          <div className="overflow-hidden rounded-2xl border border-border bg-border shadow-sm sm:rounded-3xl">
            <div className="grid grid-cols-1 gap-px sm:grid-cols-2 lg:grid-cols-4">
              {[
                {
                  num: "01",
                  icon: BookOpen,
                  title: "Enroll",
                  desc: "Join department courses and semester cohorts easily.",
                },
                {
                  num: "02",
                  icon: Layers3,
                  title: "Learn",
                  desc: "Study clean interactive lessons crafted by faculty.",
                },
                {
                  num: "03",
                  icon: Terminal,
                  title: "Practice",
                  desc: "Run and verify code directly in browser labs.",
                },
                {
                  num: "04",
                  icon: GraduationCap,
                  title: "Graduate",
                  desc: "Complete checkpoints with verified skill records.",
                },
              ].map(({ num, icon: Icon, title, desc }) => (
                <div
                  key={num}
                  className="group relative flex flex-col justify-between gap-4 bg-surface p-5 transition-colors duration-200 hover:bg-muted/55 sm:p-6 lg:p-7"
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-primary opacity-0 transition-opacity duration-200 group-hover:opacity-100"
                  />
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-primary">
                      {num}
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="h-4 w-4" />
                    </span>
                  </div>
                  <div>
                    <h3 className="font-display text-xl font-normal tracking-tight text-foreground transition-colors group-hover:text-primary">
                      {title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
