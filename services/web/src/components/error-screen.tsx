"use client";

import { Button } from "@/components/ui/buttons/button";
import { ArrowLeft, House, RefreshCw, TriangleAlert } from "lucide-react";
import Link from "next/link";

type ErrorScreenProps = {
  onRetry?: () => void;
  reference?: string;
};

export function ErrorScreen({ onRetry, reference }: ErrorScreenProps) {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-16 text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(129,140,248,0.12),transparent_55%)]"
      />
      <section
        aria-labelledby="error-title"
        className="relative w-full max-w-xl rounded-2xl border border-border bg-surface/90 p-8 text-center shadow-2xl backdrop-blur sm:p-12"
      >
        <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-amber-500/20 bg-amber-500/10 text-amber-600 dark:text-amber-400">
          <TriangleAlert aria-hidden="true" className="h-8 w-8" />
        </div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Something went wrong
        </p>
        <h1 id="error-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          We hit an unexpected error.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
          The page couldn’t load as expected. You can try again, or return to the Lerniex home page.
        </p>
        {reference ? (
          <p className="mt-5 text-xs text-muted-foreground">
            Reference: <code className="rounded bg-muted px-1.5 py-1">{reference}</code>
          </p>
        ) : null}
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {onRetry ? (
            <Button variant="primary" onClick={onRetry}>
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
              Try again
            </Button>
          ) : null}
          <Link
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md border border-border bg-surface px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/"
          >
            <House aria-hidden="true" className="h-4 w-4" />
            Go to home
          </Link>
        </div>
        <Link
          className="mt-7 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          href="/help"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          Visit the help center
        </Link>
      </section>
    </main>
  );
}
