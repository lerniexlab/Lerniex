import { BrandLogo } from "@/components/layout/brand-logo";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";

function GitHubMark() {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="h-3.5 w-3.5">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  );
}

export function Footer() {
  return (
    <footer className="relative overflow-hidden border-t border-border bg-surface/75">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(ellipse_at_top,color-mix(in_oklch,var(--primary)_7%,transparent),transparent_70%)]"
      />

      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
          {/* Left Brand & Editorial Summary */}
          <div className="space-y-4 lg:col-span-4">
            <BrandLogo />
            <p className="max-w-sm font-display text-xl font-normal leading-snug tracking-tight text-foreground sm:text-2xl">
              Where theory turns into live mastery.
            </p>
            <p className="max-w-sm text-sm leading-6 text-muted-foreground">
              Browser-native coding labs, interactive block lessons, and structured courses
              crafted for modern campuses.
            </p>
            <div className="flex flex-wrap items-center gap-2.5 pt-1">
              <LinkButton
                variant="primary"
                href="/register"
                className="min-h-8 px-3.5 py-1.5 text-xs"
              >
                <span>Get Started</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </LinkButton>
              <LinkButton
                variant="framed"
                href="/courses"
                className="min-h-8 px-3.5 py-1.5 text-xs"
              >
                <span>Browse Courses</span>
              </LinkButton>
            </div>
          </div>

          {/* Right Structured Columns + Contact Info & Links */}
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4 lg:col-span-8">
            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                Platform
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/courses"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Courses
                  </Link>
                </li>
                <li>
                  <Link
                    href="/problems"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Coding Labs
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                Resources
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/about"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    About Lerniex
                  </Link>
                </li>
                <li>
                  <Link
                    href="/help"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link
                    href="/contact"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Contact Desk
                  </Link>
                </li>
                <li>
                  <Link
                    href="/login"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Sign In
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                Legal
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <Link
                    href="/privacy"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link
                    href="/terms"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Terms of Service
                  </Link>
                </li>
                <li>
                  <Link
                    href="/settings"
                    className="text-muted-foreground transition-colors hover:text-foreground"
                  >
                    Preferences
                  </Link>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                Contact &amp; Links
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                <li>
                  <a
                    href="mailto:support@lerniex.me"
                    className="inline-flex max-w-full min-w-0 items-center gap-2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    <Mail className="h-3.5 w-3.5 shrink-0 text-primary" />
                    <span className="truncate">support@lerniex.me</span>
                  </a>
                </li>
              </ul>

              <div className="mt-4">
                {/* Secondary GitHub Repo Link */}
                <LinkButton
                  variant="secondary"
                  href="https://github.com/Asif-4520/Lerniex"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full justify-between px-3.5 py-2 text-xs"
                >
                  <span className="inline-flex min-w-0 items-center gap-2.5">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-primary/14 text-primary ring-1 ring-primary/30 transition-colors group-hover:bg-primary group-hover:text-primary-foreground group-hover:ring-primary">
                      <GitHubMark />
                    </span>
                    <span className="truncate font-semibold">GitHub · Lerniex</span>
                  </span>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-primary transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </LinkButton>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} Lerniex. Crafted for hands-on engineering mastery.</p>
          <div className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wide">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            <span>9+ Browser Runtimes · Zero Setup</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
