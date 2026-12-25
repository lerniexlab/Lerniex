"use client";

import { LinkButton } from "@/components/ui/buttons/link-button";
import { PinnedHighlight } from "@/components/ui/surface";
import { Chip } from "@/components/ui/chip";
import { ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { memo, useCallback, useEffect, useId, useRef, useState } from "react";

type FlowStageId = "author" | "execute" | "verify" | "record";

const LOOP_INTERVAL_MS = 4500;

interface FlowStage {
  readonly id: FlowStageId;
  readonly num: string;
  readonly label: string;
  readonly audience: string;
  readonly title: string;
  readonly summary: string;
  readonly ctaLabel: string;
  readonly ctaHref: string;
  readonly specs: ReadonlyArray<{ readonly k: string; readonly v: string }>;
}

const FLOW_STAGES: ReadonlyArray<FlowStage> = [
  {
    id: "author",
    num: "01",
    label: "Author",
    audience: "Teachers · Studio",
    title: "Compose living lessons with runnable blocks.",
    summary:
      "Combine structured lecture notes, live code cells, and checkpoints into one clean document.",
    ctaLabel: "Open Studio",
    ctaHref: "/editor",
    specs: [
      { k: "Format", v: "Blocks" },
      { k: "Code", v: "Runnable" },
      { k: "Sync", v: "Instant" },
    ],
  },
  {
    id: "execute",
    num: "02",
    label: "Execute",
    audience: "Coders · Sandboxes",
    title: "Run 9+ languages straight in the browser.",
    summary:
      "Zero setup friction across TypeScript, Python, Rust, Go, C++, Java, and PostgreSQL.",
    ctaLabel: "Launch Labs",
    ctaHref: "/problems",
    specs: [
      { k: "Runtimes", v: "9+ Engines" },
      { k: "Setup", v: "0 sec" },
      { k: "Isolation", v: "100%" },
    ],
  },
  {
    id: "verify",
    num: "03",
    label: "Verify",
    audience: "Auto-Graded",
    title: "Instant feedback on every single run.",
    summary:
      "Sample cases, hidden edge checks, and memory limits run automatically before you submit.",
    ctaLabel: "Try Problems",
    ctaHref: "/problems",
    specs: [
      { k: "Suites", v: "Automated" },
      { k: "Edge Cases", v: "Verified" },
      { k: "Feedback", v: "Real-Time" },
    ],
  },
  {
    id: "record",
    num: "04",
    label: "Mastery",
    audience: "Students · Cohorts",
    title: "Track verified growth across every term.",
    summary:
      "Semester tracks unify lesson completion, lab breakthroughs, and exam readiness in one place.",
    ctaLabel: "Browse Courses",
    ctaHref: "/courses",
    specs: [
      { k: "Tracks", v: "Structured" },
      { k: "Progress", v: "Live" },
      { k: "Proof", v: "Verified" },
    ],
  },
];

const RUNTIME_NODES = [
  { id: "RUST", x: 96, y: 66 },
  { id: "PY", x: 324, y: 66 },
  { id: "C++", x: 74, y: 130 },
  { id: "GO", x: 346, y: 130 },
  { id: "SQL", x: 96, y: 194 },
  { id: "TS", x: 324, y: 194 },
] as const;

type RuntimeId = (typeof RUNTIME_NODES)[number]["id"];

const VERIFY_GATES = [
  { y: 46, title: "Sample Cases", ms: "4ms", path: "M 112 130 C 142 130, 142 66, 178 66" },
  { y: 110, title: "Edge Matrix", ms: "8ms", path: "M 112 130 L 178 130" },
  { y: 174, title: "Memory Guard", ms: "OK", path: "M 112 130 C 142 130, 142 194, 178 194" },
] as const;

const COHORT_COLUMNS = [
  { x: 74, h: 48, wk: "W02" },
  { x: 120, h: 72, wk: "W04" },
  { x: 166, h: 94, wk: "W06" },
  { x: 212, h: 118, wk: "W08" },
  { x: 258, h: 140, wk: "W10" },
  { x: 304, h: 160, wk: "W12" },
] as const;

/**
 * Minimal architectural schematic rendered directly inside the open stage canvas.
 */
const FlowSchematic = memo(function FlowSchematic({
  stage,
  animateSvg,
  selectedRuntime,
  onSelectRuntime,
}: {
  stage: FlowStageId;
  animateSvg: boolean;
  selectedRuntime: RuntimeId;
  onSelectRuntime: (id: RuntimeId) => void;
}) {
  const uid = useId().replace(/:/g, "");
  const glowId = `loop-glow-${uid}`;
  const areaId = `loop-area-${uid}`;

  return (
    <svg
      viewBox="0 0 420 260"
      className="h-auto w-full select-none text-foreground"
      role="img"
      aria-label={`Diagram for ${stage} stage`}
    >
      <defs>
        <radialGradient id={glowId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.2" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={areaId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.25" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>

      {stage === "author" && (
        <g>
          <ellipse cx="210" cy="130" rx="140" ry="70" fill={`url(#${glowId})`} />

          {/* Vertical Flow Rail */}
          <line
            x1="82"
            y1="62"
            x2="82"
            y2="198"
            stroke="var(--primary)"
            strokeOpacity="0.3"
            strokeDasharray="4 5"
            strokeWidth="1.25"
          />
          <circle cx="82" cy="130" r="3" fill="var(--primary)">
            {animateSvg ? (
              <animate
                attributeName="cy"
                values="62;130;198;62"
                dur="3.4s"
                repeatCount="indefinite"
              />
            ) : null}
          </circle>

          {/* Block 1: Lecture Notes */}
          <rect
            x="98"
            y="42"
            width="244"
            height="42"
            rx="10"
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth="1.25"
          />
          <text
            x="116"
            y="60"
            fontSize="9.5"
            fontFamily="var(--font-sans)"
            fontWeight="600"
            fill="currentColor"
          >
            01 · Lesson Notes
          </text>
          <text
            x="116"
            y="74"
            fontSize="8"
            fontFamily="var(--font-mono)"
            fill="currentColor"
            fillOpacity="0.55"
          >
            Concept &amp; diagrams
          </text>

          {/* Block 2: Runnable Code Cell */}
          <rect
            x="98"
            y="102"
            width="244"
            height="56"
            rx="10"
            fill="var(--surface)"
            stroke="var(--primary)"
            strokeWidth="1.5"
          />
          <rect x="114" y="114" width="46" height="14" rx="4" fill="var(--primary)" />
          <text
            x="137"
            y="123.5"
            textAnchor="middle"
            fontSize="7.5"
            fontFamily="var(--font-mono)"
            fontWeight="700"
            fill="var(--primary-foreground)"
          >
            /code
          </text>
          <text
            x="168"
            y="124"
            fontSize="8.5"
            fontFamily="var(--font-mono)"
            fontWeight="600"
            fill="var(--primary)"
          >
            allow(key, now)
          </text>
          <text
            x="114"
            y="144"
            fontSize="8"
            fontFamily="var(--font-mono)"
            fill="currentColor"
            fillOpacity="0.65"
          >
            Live inline sandbox cell
          </text>
          <circle
            cx="320"
            cy="130"
            r="11"
            fill="var(--primary)"
            fillOpacity="0.14"
            stroke="var(--primary)"
            strokeWidth="1.1"
          />
          <polygon points="317,125.5 325,130 317,134.5" fill="var(--primary)" />

          {/* Block 3: Checkpoint */}
          <rect
            x="98"
            y="176"
            width="244"
            height="42"
            rx="10"
            fill="var(--surface)"
            stroke="var(--border)"
            strokeWidth="1.25"
          />
          <circle
            cx="118"
            cy="197"
            r="7"
            fill="var(--primary)"
            fillOpacity="0.15"
            stroke="var(--primary)"
            strokeWidth="1.1"
          />
          <path
            d="M 115 197 L 117.5 199.5 L 121.5 195"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="1.3"
            strokeLinecap="round"
          />
          <text
            x="134"
            y="200"
            fontSize="9.5"
            fontFamily="var(--font-sans)"
            fontWeight="600"
            fill="currentColor"
          >
            Auto-Graded Checkpoint
          </text>
        </g>
      )}

      {stage === "execute" && (
        <g>
          <circle cx="210" cy="130" r="96" fill={`url(#${glowId})`} />

          <circle
            cx="210"
            cy="130"
            r="88"
            fill="none"
            stroke="var(--border)"
            strokeDasharray="4 6"
            strokeWidth="1.1"
          >
            {animateSvg ? (
              <animateTransform
                attributeName="transform"
                type="rotate"
                from="0 210 130"
                to="360 210 130"
                dur="45s"
                repeatCount="indefinite"
              />
            ) : null}
          </circle>

          {RUNTIME_NODES.map((node) => {
            const active = selectedRuntime === node.id;
            return (
              <line
                key={`trace-${node.id}`}
                x1="210"
                y1="130"
                x2={node.x}
                y2={node.y}
                stroke="var(--primary)"
                strokeOpacity={active ? "0.9" : "0.3"}
                strokeWidth={active ? "1.75" : "1.1"}
                strokeDasharray="4 5"
              >
                {animateSvg ? (
                  <animate
                    attributeName="stroke-dashoffset"
                    from="18"
                    to="0"
                    dur={active ? "1s" : "1.8s"}
                    repeatCount="indefinite"
                  />
                ) : null}
              </line>
            );
          })}

          {animateSvg ? (
            <circle cx="210" cy="130" r="34" fill="none" stroke="var(--primary)" strokeWidth="1">
              <animate attributeName="r" values="34;46" dur="2.4s" repeatCount="indefinite" />
              <animate
                attributeName="stroke-opacity"
                values="0.4;0"
                dur="2.4s"
                repeatCount="indefinite"
              />
            </circle>
          ) : null}

          <circle
            cx="210"
            cy="130"
            r="35"
            fill="var(--surface)"
            stroke="var(--primary)"
            strokeWidth="1.6"
          />
          <text
            x="210"
            y="126"
            textAnchor="middle"
            fontSize="8.5"
            fontFamily="var(--font-mono)"
            fill="var(--primary)"
            fontWeight="700"
          >
            SANDBOX
          </text>
          <text
            x="210"
            y="140"
            textAnchor="middle"
            fontSize="7.5"
            fontFamily="var(--font-mono)"
            fill="currentColor"
            fillOpacity="0.65"
          >
            {selectedRuntime} · 0s
          </text>

          {RUNTIME_NODES.map((node) => {
            const active = selectedRuntime === node.id;
            return (
              <g
                key={node.id}
                onClick={() => onSelectRuntime(node.id)}
                onMouseEnter={() => onSelectRuntime(node.id)}
                className="cursor-pointer"
              >
                <rect
                  x={node.x - 24}
                  y={node.y - 14}
                  width="48"
                  height="28"
                  rx="8"
                  fill={active ? "var(--primary)" : "var(--surface)"}
                  stroke={active ? "var(--primary)" : "var(--border)"}
                  strokeWidth="1.25"
                />
                <text
                  x={node.x}
                  y={node.y + 3.5}
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="var(--font-mono)"
                  fontWeight="700"
                  fill={active ? "var(--primary-foreground)" : "currentColor"}
                >
                  {node.id}
                </text>
              </g>
            );
          })}
        </g>
      )}

      {stage === "verify" && (
        <g>
          <ellipse cx="260" cy="130" rx="120" ry="86" fill={`url(#${glowId})`} />

          <rect
            x="38"
            y="102"
            width="74"
            height="56"
            rx="12"
            fill="var(--surface)"
            stroke="var(--primary)"
            strokeWidth="1.35"
          />
          <text
            x="75"
            y="127"
            textAnchor="middle"
            fontSize="8.5"
            fontFamily="var(--font-mono)"
            fill="var(--primary)"
            fontWeight="700"
          >
            RUN
          </text>
          <text
            x="75"
            y="141"
            textAnchor="middle"
            fontSize="7.5"
            fontFamily="var(--font-mono)"
            fill="currentColor"
            fillOpacity="0.6"
          >
            3 / 3 OK
          </text>

          <g
            fill="none"
            stroke="var(--primary)"
            strokeWidth="1.5"
            strokeOpacity="0.65"
            strokeDasharray="5 5"
          >
            {VERIFY_GATES.map((gate) => (
              <path key={gate.title} d={gate.path}>
                {animateSvg ? (
                  <animate
                    attributeName="stroke-dashoffset"
                    from="20"
                    to="0"
                    dur="1.4s"
                    repeatCount="indefinite"
                  />
                ) : null}
              </path>
            ))}
          </g>

          {VERIFY_GATES.map((gate) => (
            <g key={gate.title}>
              <rect
                x="178"
                y={gate.y}
                width="202"
                height="40"
                rx="10"
                fill="var(--surface)"
                stroke="var(--border)"
                strokeWidth="1.25"
              />
              <circle
                cx="198"
                cy={gate.y + 20}
                r="7.5"
                fill="var(--primary)"
                fillOpacity="0.14"
                stroke="var(--primary)"
                strokeWidth="1.15"
              />
              <path
                d={`M 194.5 ${gate.y + 20} L 197 ${gate.y + 22.5} L 202 ${gate.y + 17.5}`}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="1.35"
                strokeLinecap="round"
              />
              <text
                x="215"
                y={gate.y + 23.5}
                fontSize="9.5"
                fontFamily="var(--font-sans)"
                fontWeight="600"
                fill="currentColor"
              >
                {gate.title}
              </text>
              <text
                x="366"
                y={gate.y + 23.5}
                textAnchor="end"
                fontSize="8.5"
                fontFamily="var(--font-mono)"
                fontWeight="700"
                fill="var(--primary)"
              >
                {gate.ms}
              </text>
            </g>
          ))}
        </g>
      )}

      {stage === "record" && (
        <g>
          <line x1="56" y1="210" x2="364" y2="210" stroke="var(--border)" strokeWidth="1.25" />
          <line
            x1="56"
            y1="130"
            x2="364"
            y2="130"
            stroke="var(--border)"
            strokeDasharray="3 5"
            strokeWidth="1"
          />

          <path
            d="M 90 162 L 136 138 L 182 116 L 228 92 L 274 70 L 320 50 L 320 210 L 90 210 Z"
            fill={`url(#${areaId})`}
          />

          {COHORT_COLUMNS.map((col, idx) => (
            <g key={col.wk}>
              <rect
                x={col.x}
                y={210 - col.h}
                width="32"
                height={col.h}
                rx="6"
                fill="var(--primary)"
                fillOpacity={0.12 + idx * 0.12}
                stroke="var(--primary)"
                strokeOpacity={idx === COHORT_COLUMNS.length - 1 ? 0.9 : 0.35}
                strokeWidth="1.2"
              />
              <text
                x={col.x + 16}
                y="226"
                textAnchor="middle"
                fontSize="8.5"
                fontFamily="var(--font-mono)"
                fill="currentColor"
                fillOpacity="0.6"
              >
                {col.wk}
              </text>
            </g>
          ))}

          <path
            d="M 90 162 L 136 138 L 182 116 L 228 92 L 274 70 L 320 50"
            fill="none"
            stroke="var(--primary)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {animateSvg ? (
            <circle cx="320" cy="50" r="6" fill="none" stroke="var(--primary)" strokeWidth="1.25">
              <animate attributeName="r" values="6;14" dur="2.1s" repeatCount="indefinite" />
              <animate
                attributeName="stroke-opacity"
                values="0.65;0"
                dur="2.1s"
                repeatCount="indefinite"
              />
            </circle>
          ) : null}
          <circle
            cx="320"
            cy="50"
            r="5.5"
            fill="var(--surface)"
            stroke="var(--primary)"
            strokeWidth="2"
          />
          <text
            x="320"
            y="32"
            textAnchor="middle"
            fontSize="8.5"
            fontFamily="var(--font-mono)"
            fontWeight="700"
            fill="var(--primary)"
          >
            96% VERIFIED
          </text>
        </g>
      )}
    </svg>
  );
});

/**
 * Clean, lightweight interactive Platform Loop section aligned with the Hero aesthetic.
 */
export function PlatformLoopShowcase() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStage, setActiveStage] = useState<FlowStageId>("execute");
  const [selectedRuntime, setSelectedRuntime] = useState<RuntimeId>("TS");
  const [isHovered, setIsHovered] = useState(false);
  const [isUserPaused, setIsUserPaused] = useState(false);
  const [isInView, setIsInView] = useState(true);
  const [isPageVisible, setIsPageVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    const onVisibilityChange = () => {
      setIsPageVisible(document.visibilityState === "visible");
    };
    document.addEventListener("visibilitychange", onVisibilityChange);
    return () => document.removeEventListener("visibilitychange", onVisibilityChange);
  }, []);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setIsInView(entry.isIntersecting);
      },
      { threshold: 0.15 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const isAutoPlaying =
    !isUserPaused && !isHovered && isInView && isPageVisible && !prefersReducedMotion;

  useEffect(() => {
    if (!isAutoPlaying) return;
    const timer = window.setInterval(() => {
      setActiveStage((prev) => {
        const idx = FLOW_STAGES.findIndex((s) => s.id === prev);
        const next = FLOW_STAGES[(idx + 1) % FLOW_STAGES.length];
        return next ? next.id : "author";
      });
    }, LOOP_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isAutoPlaying]);

  const activeIndex = FLOW_STAGES.findIndex((s) => s.id === activeStage);
  const safeIndex = activeIndex >= 0 ? activeIndex : 0;
  const currentStage = FLOW_STAGES[safeIndex] ?? FLOW_STAGES[0]!;

  const stepStage = useCallback(
    (dir: -1 | 1) => {
      const nextIdx = (safeIndex + dir + FLOW_STAGES.length) % FLOW_STAGES.length;
      const nextStage = FLOW_STAGES[nextIdx];
      if (nextStage) {
        setActiveStage(nextStage.id);
      }
    },
    [safeIndex],
  );

  const handleTabKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      stepStage(1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      stepStage(-1);
    }
  };

  return (
    <section
      ref={sectionRef}
      className="relative overflow-x-clip py-12 sm:py-16"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Clean Header Row */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Chip>
              <span className="relative flex h-2 w-2">
                {isAutoPlaying ? (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                ) : null}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
              </span>
              <span>Platform Loop</span>
            </Chip>
            <h2 className="mt-3 font-display text-3xl font-normal leading-tight tracking-tight sm:text-4xl lg:text-[2.65rem]">
              One connected loop, <PinnedHighlight>zero friction.</PinnedHighlight>
            </h2>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setIsUserPaused((prev) => !prev)}
              aria-label={isUserPaused ? "Resume platform loop" : "Pause platform loop"}
              className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-3 font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:border-primary/45 hover:text-foreground"
            >
              {isAutoPlaying ? (
                <Pause className="h-3.5 w-3.5 text-primary" />
              ) : (
                <Play className="h-3.5 w-3.5 text-primary" />
              )}
              <span>{isUserPaused ? "Paused" : isHovered ? "Locked" : "Live"}</span>
            </button>
            <button
              type="button"
              onClick={() => stepStage(-1)}
              aria-label="Previous platform stage"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:border-primary/45 hover:text-primary"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => stepStage(1)}
              aria-label="Next platform stage"
              className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-lg border border-border bg-surface text-muted-foreground transition-colors hover:border-primary/45 hover:text-primary"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Single Clean Container (Zero Nested Box Clutter) */}
        <div className="overflow-hidden rounded-2xl border border-border bg-surface shadow-sm sm:rounded-3xl">
          {/* Clean 4-Step Selector Tabs */}
          <div
            role="tablist"
            aria-label="Platform loop stages"
            onKeyDown={handleTabKeyDown}
            className="grid grid-cols-2 border-b border-border sm:grid-cols-4"
          >
            {FLOW_STAGES.map((item, idx) => {
              const selected = item.id === currentStage.id;
              return (
                <button
                  key={item.id}
                  id={`loop-tab-${item.id}`}
                  role="tab"
                  type="button"
                  aria-selected={selected}
                  aria-controls={`loop-panel-${item.id}`}
                  onClick={() => setActiveStage(item.id)}
                  className={`group relative flex min-w-0 cursor-pointer items-center justify-between gap-2 px-4 py-3.5 text-left transition-colors duration-200 sm:px-6 sm:py-4 ${
                    idx % 2 === 1 ? "border-l border-border/70" : ""
                  } ${idx > 0 ? "sm:border-l sm:border-border/70" : ""} ${
                    idx >= 2 ? "border-t border-border/70 sm:border-t-0" : ""
                  } ${selected ? "bg-primary/[0.04]" : "hover:bg-muted/45"}`}
                >
                  {selected ? (
                    <span
                      key={isAutoPlaying ? `${item.id}-run` : `${item.id}-hold`}
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-x-0 top-0 h-[2px] bg-primary ${
                        isAutoPlaying ? "animate-lerniex-progress" : "opacity-100"
                      }`}
                    />
                  ) : null}

                  <div className="flex min-w-0 items-center gap-2.5">
                    <span
                      className={`shrink-0 font-mono text-xs font-semibold ${
                        selected ? "text-primary" : "text-muted-foreground"
                      }`}
                    >
                      {item.num}
                    </span>
                    <span
                      className={`truncate font-display text-sm font-medium tracking-tight sm:text-base ${
                        selected
                          ? "text-foreground"
                          : "text-muted-foreground group-hover:text-foreground"
                      }`}
                    >
                      {item.label}
                    </span>
                  </div>

                  <span
                    className={`h-1.5 w-1.5 shrink-0 rounded-full transition-colors ${
                      selected ? "bg-primary" : "bg-border group-hover:bg-primary/40"
                    }`}
                  />
                </button>
              );
            })}
          </div>

          {/* Open 2-Column Content Split */}
          <div
            id={`loop-panel-${currentStage.id}`}
            role="tabpanel"
            aria-labelledby={`loop-tab-${currentStage.id}`}
            className="grid grid-cols-1 lg:grid-cols-12"
          >
            {/* Left Open Visual Stage */}
            <div className="relative flex min-w-0 items-center justify-center border-b border-border bg-background/45 p-5 sm:p-8 lg:col-span-6 lg:border-b-0 lg:border-r lg:p-10">
              <div
                key={currentStage.id}
                className="animate-lerniex-enter w-full max-w-md"
              >
                <FlowSchematic
                  stage={currentStage.id}
                  animateSvg={isInView && isPageVisible && !prefersReducedMotion}
                  selectedRuntime={selectedRuntime}
                  onSelectRuntime={setSelectedRuntime}
                />
              </div>
            </div>

            {/* Right Clean Narrative & Inline Specs */}
            <div className="flex min-w-0 flex-col justify-between gap-8 p-6 sm:p-8 lg:col-span-6 lg:p-10">
              <div key={currentStage.id} className="animate-lerniex-enter space-y-4">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                  {currentStage.num} · {currentStage.audience}
                </p>

                <h3 className="font-display text-2xl font-normal leading-[1.2] tracking-[-0.02em] text-foreground sm:text-3xl">
                  {currentStage.title}
                </h3>

                <p className="max-w-lg text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                  {currentStage.summary}
                </p>
              </div>

              <div className="space-y-6">
                {/* Open Inline Spec Strip (No Inner Boxes) */}
                <div className="grid grid-cols-3 gap-4 border-t border-border pt-5">
                  {currentStage.specs.map((spec) => (
                    <div key={spec.k} className="min-w-0">
                      <p className="truncate font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                        {spec.k}
                      </p>
                      <p className="mt-1 truncate font-display text-base font-medium text-foreground sm:text-lg">
                        {spec.v}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Clean Hero-Matched CTAs */}
                <div className="grid grid-cols-2 gap-3 sm:flex sm:flex-wrap sm:items-center sm:gap-3.5">
                  <LinkButton
                    variant="primary"
                    href={currentStage.ctaHref}
                    className="min-h-11 px-4 py-2.5 text-xs sm:px-5 sm:text-sm"
                  >
                    <span className="truncate">{currentStage.ctaLabel}</span>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:translate-x-0.5" />
                  </LinkButton>
                  <LinkButton
                    variant="framed"
                    href="/courses"
                    className="min-h-11 px-4 py-2.5 text-xs sm:px-5 sm:text-sm"
                  >
                    <span className="truncate">Explore Courses</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-primary transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </LinkButton>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
