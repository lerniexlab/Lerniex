"use client";

import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Card, LoadingState, Notice, StatCard } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import {
  ArrowRight,
  BookOpen,
  FileCode2,
  ScrollText,
  Shield,
  UserCheck,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";

type DashboardStats = {
  users: number;
  courses: number;
  submissions: number;
};

export default function AdminDashboardPage() {
  const [stats, setStats] = useState<DashboardStats>({ users: 0, courses: 0, submissions: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    httpClient
      .get<{ data: DashboardStats }>("/api/admin/dashboard")
      .then(({ data }) => {
        if (data) setStats(data);
        setError(null);
      })
      .catch((cause) => {
        setError(
          cause instanceof Error
            ? cause.message
            : "Sign in with an administrator account to load live platform telemetry.",
        );
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div className="max-w-2xl">
          <Chip size="sm">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>Admin Console</span>
          </Chip>
          <h1 className="mt-3 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
            Platform operations &amp; governance
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Monitor user growth, moderate published courses, review teacher applications, and inspect
            audit logs.
          </p>
        </div>

        <LinkButton
          href="/admin/audit-logs"
          variant="secondary"
          className="!min-h-9 gap-1.5 px-4 py-2 text-xs sm:text-sm"
        >
          <ScrollText className="h-4 w-4 text-primary" />
          <span>View Audit Logs</span>
        </LinkButton>
      </div>

      {error ? <Notice tone="error">{error}</Notice> : null}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
        <StatCard
          label="Total Users"
          value={stats.users}
          hint="Students & instructors"
          href="/admin/users"
          icon={Users}
          loading={loading}
        />
        <StatCard
          label="Total Courses"
          value={stats.courses}
          hint="Published & draft catalog"
          href="/admin/courses"
          icon={BookOpen}
          loading={loading}
        />
        <StatCard
          label="Code Submissions"
          value={stats.submissions}
          hint="Sandbox runs recorded"
          href="/admin/reports"
          icon={FileCode2}
          loading={loading}
        />
      </div>

      {loading ? (
        <LoadingState label="Syncing admin metrics…" />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/admin/users",
              icon: Users,
              title: "User Directory & Roles",
              desc: "Search accounts, inspect statuses, and update student/teacher/admin roles.",
              badge: "Live API",
            },
            {
              href: "/admin/teacher-applications",
              icon: UserCheck,
              title: "Teacher Applications",
              desc: "Approve or reject instructor onboarding requests in one click.",
              badge: "Review Queue",
            },
            {
              href: "/admin/courses",
              icon: BookOpen,
              title: "Course Moderation",
              desc: "Publish, draft, or archive courses across the Lerniex catalog.",
              badge: "Live API",
            },
            {
              href: "/admin/audit-logs",
              icon: ScrollText,
              title: "Security Audit Logs",
              desc: "Inspect immutable platform audit trails and role changes.",
              badge: "Live API",
            },
            {
              href: "/admin/reports",
              icon: Shield,
              title: "Platform Reports",
              desc: "Track sandbox throughput, error rates, and cohort activity.",
              badge: "Telemetry",
            },
            {
              href: "/admin/settings",
              icon: Shield,
              title: "System Controls",
              desc: "Configure sandbox limits, registration policies, and OAuth toggles.",
              badge: "Config",
            },
          ].map(({ href, icon: Icon, title, desc, badge }) => (
            <Card key={href} className="flex flex-col justify-between gap-4">
              <div>
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-primary/20 bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <Chip size="sm" tone={badge === "Live API" ? "primary" : "neutral"}>
                    {badge}
                  </Chip>
                </div>
                <h2 className="text-base font-semibold">{title}</h2>
                <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>
              </div>
              <LinkButton
                href={href}
                variant="secondary"
                className="!min-h-8 self-start gap-1.5 px-3.5 py-1.5 text-xs"
              >
                <span>Open panel</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </LinkButton>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
