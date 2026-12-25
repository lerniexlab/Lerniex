"use client";

import { useAuth } from "@/Providers/auth-provider";
import { BrandLogo } from "@/components/layout/brand-logo";
import { NAV_ITEMS, NavDropdown, type NavKey, isNavActive } from "@/components/layout/nav-dropdown";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { ThemeToggle } from "@/components/ui/buttons/theme-toggle";
import { ArrowRight, ChevronDown, Menu, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export function Navbar() {
  const pathname = usePathname();
  const { user, loading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<NavKey | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef = useRef<HTMLElement | null>(null);

  const dashboardHref =
    user?.role === "admin" ? "/admin" : user?.role === "teacher" ? "/teacher" : "/student";

  const isRealSession = Boolean(user);

  const cancelScheduledClose = useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const handleOpenMenu = useCallback(
    (key: NavKey) => {
      cancelScheduledClose();
      setOpenMenu(key);
    },
    [cancelScheduledClose],
  );

  const handleScheduleClose = useCallback(() => {
    cancelScheduledClose();
    closeTimerRef.current = setTimeout(() => {
      setOpenMenu(null);
    }, 140);
  }, [cancelScheduledClose]);

  const closeAllMenus = useCallback(() => {
    cancelScheduledClose();
    setOpenMenu(null);
    setMobileOpen(false);
  }, [cancelScheduledClose]);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname]);

  useEffect(() => {
    return () => cancelScheduledClose();
  }, [cancelScheduledClose]);

  useEffect(() => {
    if (!mobileOpen && !openMenu) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setOpenMenu(null);
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (openMenu && headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("pointerdown", onPointerDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("pointerdown", onPointerDown);
    };
  }, [mobileOpen, openMenu]);

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 border-b border-border transition-colors ${
          mobileOpen
            ? "bg-surface md:bg-background/85 md:backdrop-blur-md"
            : "bg-background/85 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-6 lg:gap-8">
            <BrandLogo />
            <nav aria-label="Primary navigation" className="hidden items-center gap-1.5 md:flex">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = isNavActive(pathname, item.href);
                const isOpen = openMenu === item.key;

                return (
                  <div
                    key={item.key}
                    onMouseEnter={() => handleOpenMenu(item.key)}
                    onMouseLeave={handleScheduleClose}
                    className="relative"
                  >
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      aria-expanded={isOpen}
                      aria-controls={`nav-dropdown-${item.key}`}
                      onFocus={() => handleOpenMenu(item.key)}
                      onClick={() => closeAllMenus()}
                      className={`group   inline-flex justify-center  h-9 items-center gap-2 rounded-lg border px-3 text-sm font-medium transition-all duration-150 active:scale-[0.98] ${
                        active
                          ? "border-primary/35 bg-primary/10 text-primary"
                          : isOpen
                            ? "border-border bg-surface text-foreground shadow-xs"
                            : "border-transparent text-muted-foreground hover:border-border/80 hover:bg-surface/90 hover:text-foreground"
                      }`}
                    >
                      <Icon
                        className={` w-full h-4 ${
                          active || isOpen
                            ? "text-primary"
                            : "text-muted-foreground group-hover:text-primary"
                        }`}
                      />
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 shrink-0 transition-transform duration-150 ${
                          isOpen ? "rotate-180 text-primary" : "opacity-60 group-hover:opacity-100"
                        }`}
                      />
                    </Link>

                    {isOpen ? <NavDropdown navKey={item.key} onNavigate={closeAllMenus} /> : null}
                  </div>
                );
              })}
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <ThemeToggle />

            <div className="hidden items-center sm:flex">
              {loading ? (
                <div className="h-9 w-28 animate-pulse rounded-lg bg-muted" />
              ) : isRealSession ? (
                <Link
                  href={dashboardHref}
                  className="btn-primary-action group inline-flex h-9 items-center gap-2 rounded-lg border border-primary/85 px-3.5 text-xs font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Dashboard</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              ) : (
                <Link
                  href="/register"
                  className="btn-primary-action group inline-flex h-9 items-center gap-2 rounded-lg border border-primary/85 px-4 text-xs font-semibold text-white transition-all duration-150 hover:-translate-y-0.5 active:translate-y-0 active:scale-[0.98]"
                >
                  <span>Get started</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform duration-150 group-hover:translate-x-0.5" />
                </Link>
              )}
            </div>

            <button
              type="button"
              className="inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background md:hidden"
              aria-expanded={mobileOpen}
              aria-controls="mobile-navbar-menu"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              onClick={() => setMobileOpen((prev) => !prev)}
            >
              {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        <div
          id="mobile-navbar-menu"
          aria-hidden={!mobileOpen}
          className={`absolute inset-x-0 top-full z-50 max-h-[calc(100vh-4rem)] origin-top overflow-y-auto border-b border-border bg-surface px-4 py-4 shadow-2xl transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] md:hidden ${
            mobileOpen
              ? "pointer-events-auto visible translate-y-0 scale-y-100 opacity-100"
              : "pointer-events-none invisible -translate-y-2 scale-y-95 opacity-0"
          }`}
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const active = isNavActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  tabIndex={mobileOpen ? undefined : -1}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setMobileOpen(false)}
                  className={`rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    active ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-border pt-4">
            {isRealSession ? (
              <LinkButton
                variant="primary"
                href={dashboardHref}
                className="w-full justify-center"
                tabIndex={mobileOpen ? undefined : -1}
                onClick={() => setMobileOpen(false)}
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Open Dashboard</span>
              </LinkButton>
            ) : (
              <LinkButton
                variant="primary"
                href="/register"
                className="w-full justify-center"
                tabIndex={mobileOpen ? undefined : -1}
                onClick={() => setMobileOpen(false)}
              >
                <span>Get started</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </LinkButton>
            )}
          </div>
        </div>
      </header>

      <div
        aria-hidden="true"
        onClick={() => setMobileOpen(false)}
        className={`fixed inset-x-0 bottom-0 top-16 z-30 bg-black/50 backdrop-blur-[2px] transition-opacity duration-300 ease-out md:hidden ${
          mobileOpen ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
      />
    </>
  );
}
