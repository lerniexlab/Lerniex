"use client";

import { BrandLogo } from "@/components/layout/brand-logo";
import { Button } from "@/components/ui/buttons/button";
import { ThemeToggle } from "@/components/ui/buttons/theme-toggle";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Eye, EyeOff, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { forwardRef, type InputHTMLAttributes, type ReactNode, useState } from "react";

export function GoogleIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 shrink-0">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.99-3.09z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.09c.95-2.85 3.6-4.96 6.72-4.96z"
      />
    </svg>
  );
}

export function GitHubIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4 shrink-0">
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.36 6.84 9.71.5.1.68-.22.68-.49 0-.24-.01-1.04-.01-1.88-2.78.62-3.37-1.21-3.37-1.21-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.9 1.57 2.35 1.12 2.92.85.09-.66.35-1.12.64-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.27 2.75 1.05A9.4 9.4 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.32 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2z"
      />
    </svg>
  );
}

/** Side-by-side Google and GitHub OAuth actions with loading lock feedback. */
export function OAuthButtons({ actionLabel = "Continue" }: { actionLabel?: string }) {
  const [redirecting, setRedirecting] = useState<"google" | "github" | null>(null);

  const startOAuth = (provider: "google" | "github") => {
    setRedirecting(provider);
    window.location.href = `/api/oauth/${provider}`;
  };

  return (
    <div className="grid grid-cols-2 gap-3">
      <Button variant="framed"
        type="button"
        className="w-full justify-center"
        aria-label={`${actionLabel} with Google`}
        disabled={redirecting !== null}
        onClick={() => startOAuth("google")}
      >
        {redirecting === "google" ? (
          <LoaderCircle className="h-4 w-4 animate-spin text-primary" />
        ) : (
          <GoogleIcon />
        )}
        <span>Google</span>
      </Button>
      <Button variant="framed"
        type="button"
        className="w-full justify-center"
        aria-label={`${actionLabel} with GitHub`}
        disabled={redirecting !== null}
        onClick={() => startOAuth("github")}
      >
        {redirecting === "github" ? (
          <LoaderCircle className="h-4 w-4 animate-spin text-primary" />
        ) : (
          <GitHubIcon />
        )}
        <span>GitHub</span>
      </Button>
    </div>
  );
}

/** Shared horizontal hairline separator between OAuth and email forms. */
export function AuthDivider({ label = "or" }: { label?: string }) {
  return (
    <div className="relative flex items-center py-0.5">
      <div className="flex-1 border-t border-border" />
      <span className="px-3 font-mono text-[10.5px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
        {label}
      </span>
      <div className="flex-1 border-t border-border" />
    </div>
  );
}

/** Accessible password field with centered show/hide visibility button. */
export const PasswordInput = forwardRef<
  HTMLInputElement,
  Omit<InputHTMLAttributes<HTMLInputElement>, "type">
>(function PasswordInput({ className = "", ...props }, ref) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <Input
        ref={ref}
        type={visible ? "text" : "password"}
        className={`pr-11 ${className}`.trim()}
        {...props}
      />
      <button
        type="button"
        aria-label={visible ? "Hide password" : "Show password"}
        onClick={() => setVisible((prev) => !prev)}
        className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
});

/** Simple, centered architectural auth layout with zero side-panel clutter. */
export function AuthShell({
  eyebrow,
  title,
  subtitle,
  children,
}: {
  eyebrow?: string;
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-clip bg-background text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_center,black_30%,transparent_78%)] dark:opacity-50"
        style={{
          backgroundImage: "radial-gradient(var(--border) 1.25px, transparent 1.25px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-0 h-72 w-[540px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,color-mix(in_oklch,var(--primary)_10%,transparent),transparent_70%)] blur-3xl"
      />

      {/* Minimal Top Bar */}
      <header className="relative mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <BrandLogo />
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="hidden items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Home</span>
          </Link>
          <ThemeToggle />
        </div>
      </header>

      {/* Centered Auth Card */}
      <main className="relative mx-auto my-auto w-full max-w-[420px] px-4 py-6 sm:px-0 sm:py-8">
        <div className="mb-6 text-center">
          {eyebrow ? (
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
              {eyebrow}
            </p>
          ) : null}
          <h1 className="mt-1.5 font-display text-2xl font-normal tracking-tight text-foreground sm:text-3xl">
            {title}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-7 dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.04)]">
          {children}
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="relative mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-5 text-xs text-muted-foreground sm:px-6 lg:px-8">
        <span>© {new Date().getFullYear()} Lerniex</span>
        <div className="flex items-center gap-4">
          <Link href="/help" className="transition-colors hover:text-foreground">
            Help
          </Link>
          <Link href="/privacy" className="transition-colors hover:text-foreground">
            Privacy
          </Link>
          <Link href="/terms" className="transition-colors hover:text-foreground">
            Terms
          </Link>
        </div>
      </footer>
    </div>
  );
}
