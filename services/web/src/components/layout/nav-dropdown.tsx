"use client";

import { httpClient } from "@/lib/http-client";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Code2,
  Database,
  type LucideIcon,
  Terminal,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export type NavKey = "courses" | "problems";

export const NAV_ITEMS: {
  key: NavKey;
  href: string;
  label: string;
  icon: LucideIcon;
}[] = [
  { key: "courses", href: "/courses", label: "Courses", icon: BookOpen },
  { key: "problems", href: "/problems", label: "Problems", icon: Terminal },
];

type NavCourse = {
  id: string;
  title: string;
  status?: string;
};

type NavProblem = {
  id: string;
  title: string;
  difficulty: string;
  type: string;
};

type NavMenuItem = {
  id: string;
  href: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
};

const COURSE_ICONS: LucideIcon[] = [Code2, Database, Terminal];

export function isNavActive(pathname: string, href: string) {
  return pathname === href || (href !== "/" && pathname.startsWith(`${href}/`));
}

export function NavDropdown({
  navKey,
  onNavigate,
}: {
  navKey: NavKey;
  onNavigate: () => void;
}) {
  const [courses, setCourses] = useState<NavCourse[]>([]);
  const [problems, setProblems] = useState<NavProblem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    if (navKey === "courses") {
      httpClient
        .get<{ data: NavCourse[] }>("/api/learning/courses")
        .then(({ data }) => {
          if (active && Array.isArray(data)) {
            setCourses(data.slice(0, 4));
          }
        })
        .catch(() => {
          if (active) setCourses([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    } else {
      httpClient
        .get<{ data: NavProblem[] }>("/api/practical/problems")
        .then(({ data }) => {
          if (active && Array.isArray(data)) {
            setProblems(data.slice(0, 4));
          }
        })
        .catch(() => {
          if (active) setProblems([]);
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }

    return () => {
      active = false;
    };
  }, [navKey]);

  const items: NavMenuItem[] =
    navKey === "courses"
      ? courses.map((course, idx) => ({
          id: course.id,
          href: `/courses/${course.id}`,
          title: course.title,
          subtitle: course.status || "Published course",
          icon: COURSE_ICONS[idx % COURSE_ICONS.length]!,
        }))
      : problems.map((problem) => ({
          id: problem.id,
          href: `/problems/${problem.id}`,
          title: problem.title,
          subtitle: `${problem.difficulty} · ${problem.type.replace("_", " ")}`,
          icon: Terminal,
        }));

  const isCourses = navKey === "courses";

  return (
    <div
      id={`nav-dropdown-${navKey}`}
      role="region"
      aria-label={`${navKey} menu`}
      className="absolute left-0 top-full z-50 w-[340px] max-w-[calc(100vw-2rem)] pt-2"
    >
      <div className="animate-lerniex-enter max-h-[calc(100vh-5rem)] overflow-y-auto rounded-xl border border-border bg-surface p-2 shadow-xl ring-1 ring-black/5 dark:ring-white/5">
        <div className="flex items-center justify-between px-2.5 py-1.5">
          <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
            {isCourses ? "Courses" : "Coding Challenges"}
          </span>
          <Link
            href={isCourses ? "/courses" : "/problems"}
            onClick={onNavigate}
            className="text-xs font-medium text-primary transition-colors hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="my-1 h-px bg-border/70" />

        {loading ? (
          <div className="space-y-1.5 p-2">
            <div className="h-11 animate-pulse rounded-lg bg-muted/60" />
            <div className="h-11 animate-pulse rounded-lg bg-muted/60" />
          </div>
        ) : items.length === 0 ? (
          <p className="px-3 py-4 text-center text-xs text-muted-foreground">
            {isCourses ? "No published courses available yet." : "No coding challenges published yet."}
          </p>
        ) : (
          <div className="space-y-0.5">
            {items.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.id}
                  href={item.href}
                  onClick={onNavigate}
                  className="group flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors hover:bg-muted/75"
                >
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border/80 bg-background text-primary transition-colors duration-150 group-hover:border-primary/40 group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13px] font-semibold text-foreground transition-colors group-hover:text-primary">
                      {item.title}
                    </p>
                    <p className="truncate text-[11px] capitalize text-muted-foreground">
                      {item.subtitle}
                    </p>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-muted-foreground/50 transition-all duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary" />
                </Link>
              );
            })}
          </div>
        )}

        <div className="mt-2 flex items-center gap-2 border-t border-border/70 pt-2">
          <Link
            href={isCourses ? "/student/courses" : "/student/practice"}
            onClick={onNavigate}
            className="inline-flex h-8 min-w-0 flex-1 items-center justify-center rounded-lg border border-border bg-background px-2.5 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-muted"
          >
            <span className="truncate">{isCourses ? "My Enrolled" : "Coding Challenges"}</span>
          </Link>
          <Link
            href={isCourses ? "/courses" : "/problems"}
            onClick={onNavigate}
            className="btn-primary-action group inline-flex h-8 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-lg border border-primary/85 px-2.5 text-xs font-semibold text-white transition-all hover:-translate-y-px active:translate-y-0"
          >
            <span className="truncate">{isCourses ? "All Courses" : "All Problems"}</span>
            <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5" />
          </Link>
        </div>
      </div>
    </div>
  );
}
