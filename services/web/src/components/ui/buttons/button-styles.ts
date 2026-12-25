import type { ButtonVariant } from "./type";

const BASE_CLASSES =
  "inline-flex cursor-pointer items-center justify-center gap-2.5 font-semibold transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 min-h-10 px-5 py-2 text-sm";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "rounded-lg btn-primary-action group border border-primary/85 text-white hover:-translate-y-0.5 active:translate-y-0",
  secondary:
    "rounded-lg btn-beam-sweep btn-secondary-action group active:scale-100",
  framed:
    "group btn-beam-sweep btn-framed-surface",
};

/**
 * Returns Tailwind CSS classes for the given button variant.
 */
export function buttonClasses(variant: ButtonVariant = "primary"): string {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]}`;
}
