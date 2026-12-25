"use client";

import { useAuth } from "@/Providers/auth-provider";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/ui/buttons/theme-toggle";
import { BookOpen, Home, LayoutDashboard, Terminal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

const WORKSPACE_TABS = [
  {
    href: "/courses",
    label: "Courses",
    icon: BookOpen,
    tooltip: "Browse engineering courses",
  },
  {
    href: "/problems",
    label: "Problems",
    icon: Terminal,
    tooltip: "Practice coding challenges",
  },
] as const;

/**
 * Shared workspace layout for `/courses` and `/problems`.
 * Uses a focused app-style top bar instead of the marketing welcome navbar.
 */
export function CatalogLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { user, loading } = useAuth();

  const dashboardHref =
    user?.role === "admin" ? "/admin" : user?.role === "teacher" ? "/teacher" : "/student";

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <span className="sm:hidden">
              <BrandLogo compact />
            </span>
            <span className="hidden sm:inline-flex">
              <BrandLogo />
            </span>

            <span aria-hidden="true" className="h-4 w-px bg-border" />

            <nav
              aria-label="Catalog navigation"
              className="inline-flex items-center gap-1 rounded-xl border border-border bg-muted/50 p-1"
            >
              {WORKSPACE_TABS.map((tab) => {
                const Icon = tab.icon;
                const active = pathname === tab.href || pathname.startsWith(`${tab.href}/`);

                return (
                  <Link
                    key={tab.href}
                    href={tab.href}
                    aria-current={active ? "page" : undefined}
                    data-tooltip={tab.tooltip}
                    data-tooltip-pos="bottom"
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-all duration-150 sm:px-3 sm:text-[13px] ${
                      active
                        ? "bg-surface font-semibold text-primary shadow-xs ring-1 ring-primary/25"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    <Icon
                      className={`h-3.5 w-3.5 shrink-0 ${active ? "text-primary" : "text-muted-foreground"}`}
                    />
                    <span>{tab.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <Link
              href="/"
              aria-label="Back to home"
              data-tooltip="Back to home"
              data-tooltip-pos="bottom"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground shadow-xs transition-colors hover:border-primary/45 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <Home className="h-4 w-4" />
            </Link>

            {loading ? (
              <div className="hidden h-9 w-24 animate-pulse rounded-lg bg-muted sm:block" />
            ) : (
              <Link
                href={dashboardHref}
                data-tooltip="Open dashboard"
                data-tooltip-pos="bottom"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground shadow-xs transition-colors hover:border-primary/45 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <LayoutDashboard className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            )}

            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="min-w-0 flex-1 overflow-x-clip">{children}</main>
    </div>
  );
}
