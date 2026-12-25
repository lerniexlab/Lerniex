import { buttonClasses } from "@/components/ui/buttons/button-styles";
import type { ButtonVariant } from "@/components/ui/buttons/type";
import { Chip } from "@/components/ui/chip";
import { ArrowUpRight, CircleAlert, LoaderCircle, Sparkles, type LucideIcon } from "lucide-react";
import Link from "next/link";
import type { ComponentPropsWithoutRef, ReactNode } from "react";

type ActionLinkSize = "xs" | "sm" | "default" | "lg" | "icon" | "icon-sm";
type ActionLinkShape = "auto" | "rounded" | "pill" | "diagonal" | "corner" | "sharp";

const ACTION_LINK_SIZE_CLASSES: Record<ActionLinkSize, string> = {
  xs: "min-h-7 px-2.5 py-1 text-xs",
  sm: "min-h-8 px-3.5 py-1.5 text-xs",
  default: "",
  lg: "min-h-12 px-6 py-3 text-sm",
  icon: "min-h-10 h-10 w-10 px-0 py-0 text-sm",
  "icon-sm": "min-h-8 h-8 w-8 px-0 py-0 text-xs",
};

const ACTION_LINK_SHAPE_CLASSES: Record<Exclude<ActionLinkShape, "auto">, string> = {
  rounded: "rounded-xl",
  pill: "rounded-full",
  diagonal: "rounded-tr-2xl rounded-bl-2xl rounded-tl-none rounded-br-none",
  corner: "rounded-tr-2xl rounded-tl-none rounded-br-none rounded-bl-none",
  sharp: "rounded-none",
};

export function ActionLink({
  href,
  children,
  variant = "primary",
  size = "default",
  shape = "auto",
  pill = false,
  sharp = false,
  fullWidth = false,
  loading = false,
  leftIcon,
  rightIcon,
  className = "",
  ...rest
}: {
  href: string;
  children: ReactNode;
  variant?: ButtonVariant;
  size?: ActionLinkSize;
  shape?: ActionLinkShape;
  pill?: boolean;
  sharp?: boolean;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  className?: string;
} & Omit<ComponentPropsWithoutRef<typeof Link>, "href" | "className" | "children">) {
  const shapeClass =
    shape !== "auto"
      ? ACTION_LINK_SHAPE_CLASSES[shape]
      : sharp
        ? ACTION_LINK_SHAPE_CLASSES.sharp
        : pill
          ? ACTION_LINK_SHAPE_CLASSES.pill
          : "";

  const classes = [
    buttonClasses(variant),
    ACTION_LINK_SIZE_CLASSES[size],
    shapeClass,
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Link href={href} aria-busy={loading || undefined} className={classes} {...rest}>
      {loading ? (
        <LoaderCircle aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin" />
      ) : leftIcon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {leftIcon}
        </span>
      ) : null}
      {children}
      {!loading && rightIcon ? (
        <span aria-hidden="true" className="inline-flex shrink-0 items-center">
          {rightIcon}
        </span>
      ) : null}
    </Link>
  );
}

export function Card({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`rounded-2xl border border-border bg-surface p-5 shadow-sm transition-colors dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.04)] ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export type BadgeTone = "neutral" | "primary" | "success" | "warning" | "danger";

export function Badge({
  children,
  tone = "neutral",
  className = "",
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  const toneClasses: Record<BadgeTone, string> = {
    neutral: "border-border bg-muted text-muted-foreground",
    primary: "border-primary/25 bg-primary/10 text-primary",
    success:
      "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    warning:
      "border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    danger: "border-red-500/25 bg-red-500/10 text-red-700 dark:text-red-300",
  };

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${toneClasses[tone]} ${className}`.trim()}
    >
      {children}
    </span>
  );
}

export function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  href,
  loading = false,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon: LucideIcon;
  href?: string;
  loading?: boolean;
}) {
  const inner = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground sm:text-[13px]">{label}</span>
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/20 bg-primary/10 text-primary ${
            href ? "transition-colors group-hover:bg-primary group-hover:text-white" : ""
          }`}
        >
          <Icon className="h-4 w-4" />
        </span>
      </div>
      <div>
        {loading ? (
          <div className="h-8 w-14 animate-pulse rounded-md bg-muted" />
        ) : (
          <p className="font-mono text-2xl font-bold tracking-tight tabular-nums text-foreground sm:text-3xl">
            {value}
          </p>
        )}
        {hint || href ? (
          <div className="mt-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <span className="truncate">{hint || ""}</span>
            {href ? (
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 opacity-0 transition-all duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary group-hover:opacity-100" />
            ) : null}
          </div>
        ) : null}
      </div>
    </>
  );

  if (href) {
    return (
      <Link
        href={href}
        className="group relative flex flex-col justify-between gap-3 rounded-2xl border border-border bg-surface p-4 shadow-xs transition-all duration-150 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-md sm:p-5 dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.04)]"
      >
        {inner}
      </Link>
    );
  }

  return (
    <Card className="flex flex-col justify-between gap-3 p-4 shadow-xs sm:p-5">{inner}</Card>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow ? (
          <div className="mb-3">
            <Chip size="sm">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span>{eyebrow}</span>
            </Chip>
          </div>
        ) : null}
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">{title}</h1>
        {description ? (
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2.5">{actions}</div> : null}
    </div>
  );
}

export function Notice({
  children,
  tone = "info",
  className = "",
}: {
  children: ReactNode;
  tone?: "info" | "error" | "success";
  className?: string;
}) {
  const toneClasses = {
    info: "border-border bg-muted/60 text-muted-foreground",
    error: "border-red-500/30 bg-red-500/5 text-red-700 dark:text-red-300",
    success:
      "border-emerald-500/30 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300",
  }[tone];

  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-xl border p-4 text-sm ${toneClasses} ${className}`.trim()}
    >
      {tone === "error" ? (
        <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function LoadingState({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="flex min-h-48 items-center justify-center gap-3 rounded-2xl border border-border bg-surface/60 p-8 text-sm text-muted-foreground">
      <LoaderCircle className="h-5 w-5 animate-spin text-primary" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-border bg-surface px-6 py-12 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <Icon className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-lg font-semibold">{title}</h2>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-6 flex justify-center gap-3">{action}</div> : null}
    </div>
  );
}

const PIN_CORNERS = [
  "-left-[3.5px] -top-[3.5px]",
  "-right-[3.5px] -top-[3.5px]",
  "-bottom-[3.5px] -left-[3.5px]",
  "-bottom-[3.5px] -right-[3.5px]",
] as const;

export function PinnedHighlight({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`relative inline-block border border-primary/55 bg-primary/5 px-2.5 py-0.5 font-medium leading-[1.12] text-primary sm:px-3 ${className}`.trim()}
    >
      {PIN_CORNERS.map((pos) => (
        <span
          key={pos}
          aria-hidden="true"
          className={`pointer-events-none absolute ${pos} h-1.5 w-1.5 border border-primary bg-background`}
        />
      ))}
      {children}
    </span>
  );
}
