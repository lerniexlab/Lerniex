"use client";

import { Chip } from "@/components/ui/chip";
import { BookOpen, FileText, GraduationCap } from "lucide-react";
import { useState } from "react";

function FallbackCoverArt({ index }: { index: number }) {
  const variant = index % 3;

  if (variant === 0) {
    return (
      <div className="relative flex h-full w-full items-center justify-center px-6 pt-6">
        <div className="w-full max-w-[232px] rounded-xl border border-border bg-surface/95 p-3 shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="mb-2.5 flex items-center justify-between text-[10px]">
            <span className="inline-flex items-center gap-1.5 font-mono font-semibold text-primary">
              <BookOpen className="h-3 w-3" />
              SYLLABUS
            </span>
            <span className="font-mono text-muted-foreground">MOD 01–04</span>
          </div>
          <div className="space-y-1.5">
            {[
              { label: "01", w: "w-4/5", active: true },
              { label: "02", w: "w-3/4", active: false },
              { label: "03", w: "w-2/3", active: false },
            ].map((row) => (
              <div key={row.label} className="flex items-center gap-2">
                <span
                  className={`font-mono text-[9px] font-semibold ${
                    row.active ? "text-primary" : "text-muted-foreground"
                  }`}
                >
                  {row.label}
                </span>
                <span
                  className={`h-2 ${row.w} rounded ${
                    row.active ? "bg-primary/25" : "bg-muted"
                  }`}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 1) {
    return (
      <div className="relative flex h-full w-full items-center justify-center px-6 pt-6">
        <div className="w-full max-w-[232px] rounded-xl border border-border bg-surface/95 p-3 shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
          <div className="mb-2 flex items-center gap-2">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-primary/14 text-primary">
              <FileText className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-[10px] font-semibold text-foreground">
              Interactive Lesson
            </span>
          </div>
          <div className="space-y-1.5 pt-1">
            <div className="h-2 w-full rounded bg-muted" />
            <div className="h-2 w-5/6 rounded bg-muted" />
            <div className="mt-2 flex gap-1.5">
              <span className="h-4 w-12 rounded bg-primary/15" />
              <span className="h-4 w-16 rounded bg-muted" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full w-full items-center justify-center px-6 pt-6">
      <div className="flex w-full max-w-[224px] flex-col gap-2 rounded-xl border border-border bg-surface/95 p-3 shadow-sm transition-transform duration-300 group-hover:-translate-y-0.5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-primary">
            <GraduationCap className="h-3.5 w-3.5" />
            COURSE TRACK
          </span>
          <span className="h-2 w-2 rounded-full bg-primary" />
        </div>
        <div className="grid grid-cols-3 gap-1.5 pt-1">
          {["Read", "Notes", "Quiz"].map((step, idx) => (
            <div
              key={step}
              className={`rounded-md border py-1.5 text-center font-mono text-[9.5px] font-medium ${
                idx === 0
                  ? "border-primary/40 bg-primary/12 text-primary"
                  : "border-border bg-muted/60 text-muted-foreground"
              }`}
            >
              {step}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * Course card thumbnail with automatic fallback to an adaptive engineering cover visual
 * when `thumbnailUrl` is omitted or fails to load.
 */
export function CourseThumbnail({
  title,
  thumbnailUrl,
  index,
  code,
  level,
}: {
  title: string;
  thumbnailUrl?: string | null;
  index: number;
  code?: string;
  level?: string;
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const showImage = Boolean(thumbnailUrl) && failedUrl !== thumbnailUrl;

  return (
    <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-border bg-muted/45">
      {showImage ? (
        <img
          src={thumbnailUrl ?? undefined}
          alt={title}
          onError={() => setFailedUrl(thumbnailUrl ?? null)}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      ) : (
        <div
          className="relative h-full w-full bg-[radial-gradient(ellipse_at_top_right,color-mix(in_oklch,var(--primary)_14%,transparent),transparent_65%)]"
          style={{
            backgroundImage:
              "radial-gradient(color-mix(in oklch, var(--foreground) 12%, transparent) 1px, transparent 1px), radial-gradient(ellipse at top right, color-mix(in oklch, var(--primary) 16%, transparent), transparent 65%)",
            backgroundSize: "16px 16px, 100% 100%",
          }}
        >
          <FallbackCoverArt index={index} />
        </div>
      )}

      {/* Top Overlay Badges */}
      <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface/90 px-2 py-0.5 font-mono text-[10.5px] font-semibold tracking-[0.08em] text-foreground shadow-xs backdrop-blur-sm">
          <span className="text-primary">{String(index + 1).padStart(2, "0")}</span>
          {code ? <span className="text-muted-foreground">· {code}</span> : null}
        </span>

        <Chip size="sm">
          {level || "Published"}
        </Chip>
      </div>
    </div>
  );
}
