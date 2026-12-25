import { SiteLayout } from "@/components/layout/site-layout";
import { ActionLink, PinnedHighlight } from "@/components/ui/surface";
import { Chip } from "@/components/ui/chip";
import { ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import Link from "next/link";

export interface LegalSummaryTile {
  readonly num: string;
  readonly label: string;
  readonly value: string;
  readonly note: string;
}

export interface LegalSection {
  readonly id: string;
  readonly num: string;
  readonly title: string;
  readonly paragraphs: ReadonlyArray<string>;
  readonly bullets?: ReadonlyArray<string>;
}

/**
 * Shared architectural legal document template for /privacy and /terms.
 * Pairs a hairline summary strip, sticky anchor index, and structured clauses.
 */
export function LegalDocumentLayout({
  docType,
  headingPrefix,
  headingHighlight,
  description,
  effectiveDate,
  siblingHref,
  siblingLabel,
  summaryTiles,
  sections,
}: {
  docType: "Privacy Policy" | "Terms of Service";
  headingPrefix: string;
  headingHighlight: string;
  description: string;
  effectiveDate: string;
  siblingHref: string;
  siblingLabel: string;
  summaryTiles: ReadonlyArray<LegalSummaryTile>;
  sections: ReadonlyArray<LegalSection>;
}) {
  return (
    <SiteLayout>
      {/* Hero Header */}
      <section className="relative overflow-x-clip border-b border-border/80">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35 [mask-image:radial-gradient(ellipse_at_center,black_35%,transparent_80%)] dark:opacity-55"
          style={{
            backgroundImage: "radial-gradient(var(--border) 1.25px, transparent 1.25px)",
            backgroundSize: "24px 24px",
          }}
        />
        <div className="relative mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <Chip>
                <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                <span>Legal · {docType}</span>
              </Chip>
              <h1 className="mt-4 font-display text-3xl font-normal leading-tight tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
                {headingPrefix} <PinnedHighlight>{headingHighlight}</PinnedHighlight>
              </h1>
              <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                {description}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2.5 sm:items-end">
              <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Effective {effectiveDate}
              </span>
              <ActionLink href={siblingHref} variant="framed" size="sm">
                <span>{siblingLabel}</span>
                <ArrowUpRight className="h-3.5 w-3.5 text-primary" />
              </ActionLink>
            </div>
          </div>

          {/* 3-Cell At-a-Glance Summary Strip */}
          <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-border shadow-sm sm:rounded-3xl">
            <div className="grid grid-cols-1 gap-px sm:grid-cols-3">
              {summaryTiles.map((tile) => (
                <div
                  key={tile.num}
                  className="bg-surface p-5 transition-colors hover:bg-muted/50 sm:p-6"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-primary">
                      {tile.num}
                    </span>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {tile.label}
                    </span>
                  </div>
                  <p className="mt-2 font-display text-lg font-normal tracking-tight text-foreground sm:text-xl">
                    {tile.value}
                  </p>
                  <p className="mt-1 text-xs leading-5 text-muted-foreground">{tile.note}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Section Index */}
      <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Compact Mobile Quick Jump Pills */}
        <div className="mb-6 flex flex-wrap gap-1.5 lg:hidden">
          {sections.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 font-mono text-[11px] text-muted-foreground transition-colors hover:border-primary/50 hover:text-foreground"
            >
              <span className="text-primary">{sec.num}</span>
              <span>{sec.title}</span>
            </a>
          ))}
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Desktop Sticky Index + Contact Box */}
          <aside className="hidden lg:col-span-4 lg:block">
            <div className="sticky top-24 space-y-5">
              <div className="overflow-hidden rounded-2xl border border-border bg-surface">
                <div className="border-b border-border bg-muted/25 px-5 py-3">
                  <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                    Contents
                  </span>
                </div>
                <nav className="divide-y divide-border" aria-label={`${docType} sections`}>
                  {sections.map((sec) => (
                    <a
                      key={sec.id}
                      href={`#${sec.id}`}
                      className="group flex items-center justify-between gap-3 px-5 py-3 text-sm text-muted-foreground transition-colors hover:bg-muted/40 hover:text-foreground"
                    >
                      <span className="flex min-w-0 items-center gap-2.5">
                        <span className="font-mono text-[11px] font-semibold text-primary">
                          {sec.num}
                        </span>
                        <span className="truncate font-medium">{sec.title}</span>
                      </span>
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-opacity group-hover:opacity-100" />
                    </a>
                  ))}
                </nav>
              </div>

              <div className="rounded-2xl border border-border bg-surface p-5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                  Questions?
                </p>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  Reach our team directly regarding campus privacy, data requests, or usage terms.
                </p>
                <div className="mt-4 flex flex-col gap-2">
                  <a
                    href="mailto:support@lerniex.me"
                    className="inline-flex items-center gap-2 text-xs font-medium text-foreground transition-colors hover:text-primary"
                  >
                    <Mail className="h-3.5 w-3.5 text-primary" />
                    <span>support@lerniex.me</span>
                  </a>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <span>Open Contact Desk</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          {/* Clauses Container */}
          <div className="lg:col-span-8">
            <div className="overflow-hidden rounded-2xl border border-border bg-border shadow-sm sm:rounded-3xl">
              <div className="grid grid-cols-1 gap-px">
                {sections.map((sec) => (
                  <article
                    key={sec.id}
                    id={sec.id}
                    className="scroll-mt-24 bg-surface p-6 sm:p-8"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="font-mono text-[11px] font-semibold tracking-[0.14em] text-primary">
                        {sec.num}
                      </span>
                      <h2 className="font-display text-xl font-normal tracking-tight text-foreground sm:text-2xl">
                        {sec.title}
                      </h2>
                    </div>

                    <div className="mt-3.5 space-y-3 text-sm leading-7 text-muted-foreground">
                      {sec.paragraphs.map((text, idx) => (
                        <p key={`${sec.id}-p-${idx}`}>{text}</p>
                      ))}
                    </div>

                    {sec.bullets && sec.bullets.length > 0 ? (
                      <ul className="mt-4 space-y-2 border-t border-border/70 pt-4 text-sm text-muted-foreground">
                        {sec.bullets.map((item) => (
                          <li key={item} className="flex items-start gap-2.5 leading-6">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </article>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}
