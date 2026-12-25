import type { ReactNode } from "react";

export type ChipTone = "neutral" | "primary";
export type ChipSize = "sm" | "md";

const TONE_CLASSES: Record<ChipTone, string> = {
  neutral:
    "border-border/80 bg-surface/85 text-neutral-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.6)] dark:border-white/12 dark:bg-surface/75 dark:text-white dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]",
  primary:
    "border-primary/25 bg-primary/[0.09] text-neutral-950 shadow-[inset_0_1px_0_rgb(255_255_255/0.45)] dark:border-primary/35 dark:bg-primary/[0.15] dark:text-white dark:shadow-[inset_0_1px_0_rgb(255_255_255/0.06)]",
};

const CORNER_TONES: Record<ChipTone, string> = {
  neutral: "border-primary/85 dark:border-primary",
  primary: "border-primary",
};

const CORNER_POSITIONS = [
  "-left-px -top-px border-l-[1.5px] border-t-[1.5px]",
  "-right-px -top-px border-r-[1.5px] border-t-[1.5px]",
  "-bottom-px -left-px border-b-[1.5px] border-l-[1.5px]",
  "-bottom-px -right-px border-b-[1.5px] border-r-[1.5px]",
] as const;

const SIZE_CLASSES: Record<ChipSize, { body: string; corner: string }> = {
  sm: {
    body: "gap-1.5 px-2.5 py-[5px] text-[10px] leading-none tracking-[0.1em]",
    corner: "h-[6px] w-[6px]",
  },
  md: {
    body: "gap-2 px-3.5 py-[6.5px] text-[11px] leading-none tracking-[0.11em]",
    corner: "h-[7.5px] w-[7.5px]",
  },
};

/**
 * Static informational corner-bracketed tag chip.
 * Pairs a clean frosted glass surface and subtle hairline border with
 * four crisp 90° primary corner angles, keeping labels black/white by theme.
 * Strictly non-interactive (`<span>`, never a button or link).
 */
export function Chip({
  children,
  tone = "neutral",
  size = "md",
  className = "",
}: {
  children: ReactNode;
  tone?: ChipTone;
  size?: ChipSize;
  className?: string;
}) {
  const sizing = SIZE_CLASSES[size];

  return (
    <span
      className={`relative inline-flex cursor-default select-none items-center rounded-[2px] border font-sans font-semibold uppercase backdrop-blur-md ${TONE_CLASSES[tone]} ${sizing.body} ${className}`.trim()}
    >
      {CORNER_POSITIONS.map((position) => (
        <span
          key={position}
          aria-hidden="true"
          className={`pointer-events-none absolute ${position} ${sizing.corner} ${CORNER_TONES[tone]}`}
        />
      ))}
      {children}
    </span>
  );
}
