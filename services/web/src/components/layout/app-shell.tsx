"use client";

import { useAuth } from "@/Providers/auth-provider";
import { BrandLogo } from "@/components/layout/brand-logo";
import { ThemeToggle } from "@/components/ui/buttons/theme-toggle";
import { ActionLink, Badge } from "@/components/ui/surface";
import {
  Activity,
  ArrowLeft,
  BarChart3,
  Bell,
  BookOpen,
  Bookmark,
  ClipboardCheck,
  Code2,
  Compass,
  FileCode2,
  GraduationCap,
  KeyRound,
  LayoutDashboard,
  LogIn,
  LogOut,
  type LucideIcon,
  Megaphone,
  Menu,
  MonitorSmartphone,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  Settings,
  SlidersHorizontal,
  Terminal,
  UserCheck,
  UserCog,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { type ReactNode, useEffect, useState } from "react";

export type WorkspacePanel = "student" | "teacher" | "admin" | "settings";

type NavItem = {
  href: string;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
  matchPrefixes?: string[];
};

type NavGroup = {
  title: string;
  items: NavItem[];
};

const PANEL_META: Record<WorkspacePanel, { label: string; badge: string; homeHref: string }> = {
  student: { label: "Student Hub", badge: "Learner", homeHref: "/student" },
  teacher: { label: "Teacher Studio", badge: "Creator", homeHref: "/teacher" },
  admin: { label: "Admin Console", badge: "Operator", homeHref: "/admin" },
  settings: { label: "Account Settings", badge: "Account", homeHref: "/settings" },
};

const PANEL_NAV: Record<WorkspacePanel, NavGroup[]> = {
  student: [
    {
      title: "Learning",
      items: [
        { href: "/student", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/student/courses", label: "My Courses", icon: BookOpen },
        {
          href: "/student/practice",
          label: "Coding Challenges",
          icon: Code2,
          matchPrefixes: ["/student/problems"],
        },
      ],
    },
    {
      title: "Performance",
      items: [
        { href: "/student/assessments", label: "Assessments", icon: ClipboardCheck },
        { href: "/student/submissions", label: "Submissions", icon: FileCode2 },
        { href: "/student/progress", label: "Progress", icon: Activity },
      ],
    },
    {
      title: "Personal",
      items: [
        { href: "/student/bookmarks", label: "Bookmarks", icon: Bookmark },
        { href: "/student/notifications", label: "Notifications", icon: Bell },
      ],
    },
  ],
  teacher: [
    {
      title: "Studio",
      items: [
        { href: "/teacher", label: "Overview", icon: LayoutDashboard, exact: true },
        { href: "/teacher/courses", label: "Courses", icon: BookOpen },
        { href: "/teacher/problems", label: "Problems", icon: Code2 },
      ],
    },
    {
      title: "Teaching",
      items: [
        { href: "/teacher/assessments", label: "Assessments", icon: ClipboardCheck },
        { href: "/teacher/students", label: "Students", icon: GraduationCap },
        { href: "/teacher/submissions", label: "Submissions", icon: FileCode2 },
      ],
    },
    {
      title: "Insights",
      items: [
        { href: "/teacher/analytics", label: "Analytics", icon: BarChart3 },
        { href: "/teacher/announcements", label: "Announcements", icon: Megaphone },
      ],
    },
  ],
  admin: [
    {
      title: "Command",
      items: [
        { href: "/admin", label: "Dashboard", icon: LayoutDashboard, exact: true },
        { href: "/admin/users", label: "Users", icon: Users },
        { href: "/admin/teachers", label: "Teachers", icon: GraduationCap },
        {
          href: "/admin/teacher-applications",
          label: "Applications",
          icon: UserCheck,
        },
      ],
    },
    {
      title: "Content & Ops",
      items: [
        { href: "/admin/courses", label: "Courses", icon: BookOpen },
        { href: "/admin/problems", label: "Problems", icon: Code2 },
        { href: "/admin/assessments", label: "Assessments", icon: ClipboardCheck },
      ],
    },
    {
      title: "Governance",
      items: [
        { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
        { href: "/admin/reports", label: "Reports", icon: BarChart3 },
        { href: "/admin/audit-logs", label: "Audit Logs", icon: ScrollText },
        { href: "/admin/settings", label: "System Settings", icon: Settings },
      ],
    },
  ],
  settings: [
    {
      title: "Account",
      items: [
        { href: "/settings", label: "Overview", icon: UserCog, exact: true },
        { href: "/settings/profile", label: "Profile", icon: Users },
        { href: "/settings/security", label: "Security", icon: KeyRound },
        { href: "/settings/sessions", label: "Active Sessions", icon: MonitorSmartphone },
        { href: "/settings/preferences", label: "Preferences", icon: SlidersHorizontal },
      ],
    },
  ],
};

const SIDEBAR_STORAGE_KEY = "lerniex-sidebar-collapsed";

function isNavItemActive(item: NavItem, pathname: string): boolean {
  if (item.exact) {
    return pathname === item.href;
  }
  if (pathname === item.href || pathname.startsWith(`${item.href}/`)) {
    return true;
  }
  return Boolean(
    item.matchPrefixes?.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`))
  );
}

function sidebarLinkClasses(active: boolean, isCollapsed: boolean): string {
  const layout = isCollapsed
    ? "h-9 w-9 justify-center gap-0 px-0"
    : "h-9 w-full justify-start gap-2.5 px-2.5";
  const state = active
    ? "bg-primary/10 font-semibold text-primary shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--primary)_24%,transparent)]"
    : "text-muted-foreground hover:bg-muted/80 hover:text-foreground";

  return `group relative flex items-center rounded-lg text-[13.5px] font-medium transition-colors ${layout} ${state}`;
}

export function AppShell({
  panel,
  children,
}: {
  panel: WorkspacePanel;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (saved === "true") {
      setCollapsed(true);
    }
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setDrawerOpen(false);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, String(next));
      return next;
    });
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  const groups = PANEL_NAV[panel];
  const meta = PANEL_META[panel];
  const activeItem = groups.flatMap((group) => group.items).find((item) => isNavItemActive(item, pathname));
  const dashboardPanel: Exclude<WorkspacePanel, "settings"> =
    user?.role === "teacher" ? "teacher" : user?.role === "admin" ? "admin" : "student";
  const dashboardMeta = PANEL_META[dashboardPanel];
  const showBottomSettings = panel === "student" || panel === "settings";

  const renderSidebarContent = ({ isDrawer = false }: { isDrawer?: boolean } = {}) => {
    const isCollapsed = collapsed && !isDrawer;

    return (
      <div className="relative flex h-full min-h-0 flex-col overflow-hidden bg-[radial-gradient(ellipse_at_top_left,color-mix(in_oklch,var(--primary)_6%,transparent),transparent_48%)]">
        {/* Sidebar Header (always h-16, aligned with main header) */}
        <div
          className={`flex h-16 shrink-0 items-center border-b border-border ${
            isCollapsed ? "justify-center px-2" : "justify-between gap-2 px-4"
          }`}
        >
          <BrandLogo compact={isCollapsed} />
          {isDrawer ? (
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setDrawerOpen(false)}
              className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-background/80 text-muted-foreground transition-colors hover:border-primary/40 hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            >
              <X className="h-4 w-4" />
            </button>
          ) : !isCollapsed ? (
            <span className="rounded-md border border-primary/20 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-primary">
              {meta.badge}
            </span>
          ) : null}
        </div>

        {/* Main Panel Navigation */}
        <nav
          aria-label={`${meta.label} sidebar`}
          className={`sidebar-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain ${
            isCollapsed ? "px-2.5 py-4" : "px-3.5 py-4"
          }`}
        >
          {panel === "settings" ? (
            <div className={isCollapsed ? "flex justify-center pb-3" : "pb-3"}>
              <Link
                href={dashboardMeta.homeHref}
                onClick={() => setDrawerOpen(false)}
                aria-label={isCollapsed ? `Back to ${dashboardMeta.label}` : undefined}
                data-tooltip={isCollapsed ? `Back to ${dashboardMeta.label}` : undefined}
                data-tooltip-pos="right"
                className={`flex items-center gap-2.5 rounded-lg border border-border bg-background/80 text-xs font-semibold text-foreground shadow-xs transition-colors hover:border-primary/45 hover:bg-muted hover:text-primary ${
                  isCollapsed ? "h-9 w-9 justify-center px-0" : "h-9 px-3"
                }`}
              >
                <ArrowLeft className="h-3.5 w-3.5 shrink-0" />
                {!isCollapsed ? (
                  <span className="truncate whitespace-nowrap">Back to {dashboardMeta.label}</span>
                ) : null}
              </Link>
            </div>
          ) : null}

          {groups.map((group, groupIndex) => (
            <div key={group.title}>
              {groupIndex > 0 ? (
                <div
                  aria-hidden="true"
                  className={isCollapsed ? "mx-auto my-3 h-px w-6 bg-border/80" : "mx-2 my-3.5 h-px bg-border/65"}
                />
              ) : null}
              <div className={`space-y-1.5 ${isCollapsed ? "flex flex-col items-center" : ""}`}>
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isNavItemActive(item, pathname);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setDrawerOpen(false)}
                      aria-label={isCollapsed ? item.label : undefined}
                      data-tooltip={isCollapsed ? item.label : undefined}
                      data-tooltip-pos="right"
                      className={sidebarLinkClasses(active, isCollapsed)}
                    >
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
                          active && !isCollapsed ? "bg-primary/15 text-primary" : ""
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 transition-colors ${
                            active
                              ? "text-primary"
                              : "text-muted-foreground group-hover:text-primary"
                          }`}
                        />
                      </span>
                      {!isCollapsed ? (
                        <span className="min-w-0 flex-1 truncate whitespace-nowrap leading-5">
                          {item.label}
                        </span>
                      ) : null}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom Quick Links, Settings & User Card */}
        <div
          className={`shrink-0 border-t border-border bg-background/35 ${
            isCollapsed ? "flex flex-col items-center px-2.5 py-3.5" : "px-3.5 py-3.5"
          }`}
        >
          <div className={`mb-3 space-y-1.5 ${isCollapsed ? "flex flex-col items-center" : ""}`}>
            <Link
              href="/courses"
              onClick={() => setDrawerOpen(false)}
              aria-label={isCollapsed ? "Courses" : undefined}
              data-tooltip={isCollapsed ? "Courses" : "Browse courses"}
              data-tooltip-pos="right"
              className={sidebarLinkClasses(
                pathname === "/courses" || pathname.startsWith("/courses/"),
                isCollapsed
              )}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
                  (pathname === "/courses" || pathname.startsWith("/courses/")) && !isCollapsed
                    ? "bg-primary/15 text-primary"
                    : ""
                }`}
              >
                <BookOpen
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    pathname === "/courses" || pathname.startsWith("/courses/")
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-primary"
                  }`}
                />
              </span>
              {!isCollapsed ? (
                <span className="min-w-0 flex-1 truncate whitespace-nowrap leading-5">
                  Courses
                </span>
              ) : null}
            </Link>

            <Link
              href="/problems"
              onClick={() => setDrawerOpen(false)}
              aria-label={isCollapsed ? "Problems" : undefined}
              data-tooltip={isCollapsed ? "Problems" : "Browse coding & bug challenges"}
              data-tooltip-pos="right"
              className={sidebarLinkClasses(
                pathname === "/problems" || pathname.startsWith("/problems/"),
                isCollapsed
              )}
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
                  (pathname === "/problems" || pathname.startsWith("/problems/")) && !isCollapsed
                    ? "bg-primary/15 text-primary"
                    : ""
                }`}
              >
                <Terminal
                  className={`h-4 w-4 shrink-0 transition-colors ${
                    pathname === "/problems" || pathname.startsWith("/problems/")
                      ? "text-primary"
                      : "text-muted-foreground group-hover:text-primary"
                  }`}
                />
              </span>
              {!isCollapsed ? (
                <span className="min-w-0 flex-1 truncate whitespace-nowrap leading-5">
                  Problems
                </span>
              ) : null}
            </Link>

            {showBottomSettings ? (
              <Link
                href="/settings"
                onClick={() => setDrawerOpen(false)}
                aria-label={isCollapsed ? "Settings" : undefined}
                data-tooltip={isCollapsed ? "Settings" : "Student & Account Settings"}
                data-tooltip-pos="right"
                className={sidebarLinkClasses(panel === "settings", isCollapsed)}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
                    panel === "settings" && !isCollapsed ? "bg-primary/15 text-primary" : ""
                  }`}
                >
                  <Settings
                    className={`h-4 w-4 shrink-0 transition-colors ${
                      panel === "settings"
                        ? "text-primary"
                        : "text-muted-foreground group-hover:text-primary"
                    }`}
                  />
                </span>
                {!isCollapsed ? (
                  <span className="min-w-0 flex-1 truncate whitespace-nowrap leading-5">
                    Settings
                  </span>
                ) : null}
              </Link>
            ) : null}
          </div>

          {user ? (
            <div
              className={`flex rounded-xl border border-border bg-surface/90 shadow-xs ${
                isCollapsed ? "flex-col items-center gap-2 p-1.5" : "items-center gap-2 p-2"
              }`}
            >
              <Link
                href="/settings/profile"
                onClick={() => setDrawerOpen(false)}
                aria-label={isCollapsed ? `${user.displayName || user.username} profile` : undefined}
                data-tooltip={
                  isCollapsed
                    ? `${user.displayName || user.username} · Profile`
                    : "Open profile settings"
                }
                data-tooltip-pos="right"
                className={`group flex min-w-0 items-center gap-2.5 rounded-lg transition-colors ${
                  isCollapsed ? "justify-center" : "flex-1 p-0.5 hover:bg-muted/60"
                }`}
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/14 font-mono text-xs font-bold uppercase text-primary ring-1 ring-primary/25 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  {(user.displayName || user.username || user.email).slice(0, 2)}
                </span>
                {!isCollapsed ? (
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-semibold text-foreground transition-colors group-hover:text-primary">
                      {user.displayName || user.username}
                    </span>
                    <span className="block truncate font-mono text-[10.5px] text-muted-foreground">
                      @{user.username}
                    </span>
                  </span>
                ) : null}
              </Link>
              <button
                type="button"
                aria-label="Log out"
                data-tooltip="Log out"
                data-tooltip-pos={isCollapsed ? "right" : "top"}
                onClick={handleLogout}
                className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-background/80 text-muted-foreground transition-colors hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : isCollapsed ? (
            <Link
              href="/login"
              aria-label="Sign in"
              data-tooltip="Sign in to sync"
              data-tooltip-pos="right"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs transition-opacity hover:opacity-90"
            >
              <LogIn className="h-4 w-4" />
            </Link>
          ) : (
            <ActionLink href="/login" variant="primary" size="sm" className="w-full">
              Sign in to sync
            </ActionLink>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Desktop & Tablet Sticky Sidebar (md+) */}
      <aside
        className={`relative hidden shrink-0 border-r border-border bg-surface md:sticky md:top-0 md:z-30 md:block md:h-screen ${
          collapsed ? "w-[72px]" : "w-[252px]"
        }`}
      >
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          data-tooltip={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          data-tooltip-pos="right"
          aria-expanded={!collapsed}
          className="absolute -right-3.5 top-[18px] z-10 inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-border bg-surface text-muted-foreground shadow-sm ring-2 ring-background transition-all duration-150 hover:scale-105 hover:border-primary/50 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          {collapsed ? (
            <PanelLeftOpen className="h-3.5 w-3.5" />
          ) : (
            <PanelLeftClose className="h-3.5 w-3.5" />
          )}
        </button>

        {renderSidebarContent()}
      </aside>

      {/* Slide-Over Left Navigation Drawer (< md) */}
      <div
        aria-hidden={!drawerOpen}
        className={`fixed inset-0 z-50 flex md:hidden ${
          drawerOpen
            ? "pointer-events-auto visible"
            : "pointer-events-none invisible transition-[visibility] delay-200"
        }`}
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className={`fixed inset-0 bg-black/50 backdrop-blur-[2px] transition-opacity duration-200 ease-out ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
        />
        <aside
          className={`relative z-10 flex h-full w-[280px] max-w-[85vw] flex-col border-r border-border bg-surface shadow-2xl transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            drawerOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          {renderSidebarContent({ isDrawer: true })}
        </aside>
      </div>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 md:pl-7 lg:px-8">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
              {/* Mobile Drawer Trigger (< md) */}
              <button
                type="button"
                className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:border-primary/45 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:hidden"
                aria-label="Open navigation"
                data-tooltip="Open navigation"
                data-tooltip-pos="bottom"
                aria-expanded={drawerOpen}
                onClick={() => setDrawerOpen(true)}
              >
                <Menu className="h-4 w-4" />
              </button>

              <div className="flex min-w-0 items-center gap-2">
                <Link
                  href={meta.homeHref}
                  className="truncate text-sm font-semibold tracking-tight text-foreground transition-colors hover:text-primary"
                >
                  {meta.label}
                </Link>
                {activeItem ? (
                  <>
                    <span aria-hidden="true" className="hidden text-muted-foreground/45 sm:inline">
                      /
                    </span>
                    <span className="hidden truncate font-mono text-xs font-medium text-muted-foreground sm:inline">
                      {activeItem.label}
                    </span>
                  </>
                ) : null}
                <Badge tone="neutral" className="hidden lg:inline-flex">
                  {meta.badge}
                </Badge>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <Link
                href="/courses"
                data-tooltip="Browse course catalog"
                data-tooltip-pos="bottom"
                className="hidden h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-medium text-foreground shadow-xs transition-colors hover:border-primary/45 hover:bg-muted hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:inline-flex"
              >
                <Compass className="h-3.5 w-3.5 shrink-0 text-primary" />
                <span>Catalog</span>
              </Link>

              <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:block" />

              <Link
                href="/student/notifications"
                aria-label="Notifications"
                data-tooltip="Notifications"
                data-tooltip-pos="bottom"
                className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                  pathname.startsWith("/student/notifications")
                    ? "border-primary/45 bg-primary/10 text-primary"
                    : "border-border bg-surface text-foreground hover:border-primary/45 hover:bg-muted hover:text-primary"
                }`}
              >
                <Bell className="h-4 w-4 shrink-0" />
              </Link>

              <ThemeToggle />

              {!user ? (
                <Link
                  href="/login"
                  className="inline-flex h-9 items-center justify-center rounded-lg bg-primary px-3.5 text-xs font-semibold text-primary-foreground shadow-xs transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  Log in
                </Link>
              ) : null}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto w-full max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
