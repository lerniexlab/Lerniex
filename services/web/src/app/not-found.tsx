import Link from "next/link";
import { ArrowLeft, House, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-6 py-16 text-foreground">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(129,140,248,0.12),transparent_55%)]"
      />
      <section
        aria-labelledby="not-found-title"
        className="relative w-full max-w-xl rounded-2xl border border-border bg-surface/90 p-8 text-center shadow-2xl backdrop-blur sm:p-12"
      >
        <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/20 bg-primary/10 text-primary">
          <SearchX aria-hidden="true" className="h-8 w-8" />
        </div>
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-muted-foreground">
          Error 404
        </p>
        <h1 id="not-found-title" className="text-3xl font-semibold tracking-tight sm:text-4xl">
          Page not found
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
          This page may have moved, or the address might be incorrect. Let’s get you back on track.
        </p>
        <div className="mt-8 flex justify-center">
          <Link
            className="inline-flex h-10 items-center justify-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
            href="/"
          >
            <House aria-hidden="true" className="h-4 w-4" />
            Go to home
          </Link>
        </div>
        <Link
          className="mt-7 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          href="/explore"
        >
          <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
          Explore Lerniex
        </Link>
      </section>
    </main>
  );
}
