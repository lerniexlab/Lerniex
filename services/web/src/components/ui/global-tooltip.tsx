"use client";

import { useEffect, useRef, useState } from "react";

type TooltipSide = "top" | "bottom" | "left" | "right";

type TooltipState = {
  text: string;
  side: TooltipSide;
  x: number;
  y: number;
  open: boolean;
};

const GAP = 8;
const VIEWPORT_PADDING = 10;
const HOVER_DELAY_MS = 140;

function parseSide(value: string | null): TooltipSide {
  if (value === "bottom" || value === "left" || value === "right") {
    return value;
  }
  return "top";
}

function resolveTooltipPosition(rect: DOMRect, preferred: TooltipSide): {
  side: TooltipSide;
  x: number;
  y: number;
} {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  let side = preferred;

  // Auto-flip if target sits too close to the preferred viewport edge
  if (side === "top" && rect.top < 44) {
    side = "bottom";
  } else if (side === "bottom" && vh - rect.bottom < 44) {
    side = "top";
  } else if (side === "left" && rect.left < 120) {
    side = "right";
  } else if (side === "right" && vw - rect.right < 120) {
    side = "left";
  }

  if (side === "bottom") {
    return {
      side,
      x: Math.min(Math.max(rect.left + rect.width / 2, 72), vw - 72),
      y: Math.min(rect.bottom + GAP, vh - VIEWPORT_PADDING),
    };
  }

  if (side === "left") {
    return {
      side,
      x: Math.max(rect.left - GAP, VIEWPORT_PADDING),
      y: Math.min(Math.max(rect.top + rect.height / 2, 24), vh - 24),
    };
  }

  if (side === "right") {
    return {
      side,
      x: Math.min(rect.right + GAP, vw - VIEWPORT_PADDING),
      y: Math.min(Math.max(rect.top + rect.height / 2, 24), vh - 24),
    };
  }

  return {
    side: "top",
    x: Math.min(Math.max(rect.left + rect.width / 2, 72), vw - 72),
    y: Math.max(rect.top - GAP, VIEWPORT_PADDING),
  };
}

/**
 * Global attribute-driven tooltip observer.
 * Add `data-tooltip="..."` (and optional `data-tooltip-pos="top|bottom|left|right"`)
 * to any element anywhere in the app.
 */
export function GlobalTooltip() {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);
  const activeTargetRef = useRef<HTMLElement | null>(null);
  const openTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const clearPending = () => {
      if (openTimerRef.current !== null) {
        window.clearTimeout(openTimerRef.current);
        openTimerRef.current = null;
      }
    };

    const hide = () => {
      clearPending();
      activeTargetRef.current = null;
      setTooltip(null);
    };

    const showFor = (target: HTMLElement, immediate = false) => {
      const text = target.getAttribute("data-tooltip")?.trim();
      if (!text) {
        hide();
        return;
      }

      clearPending();
      activeTargetRef.current = target;

      const mount = () => {
        if (!activeTargetRef.current || !document.contains(activeTargetRef.current)) {
          return;
        }
        const preferred = parseSide(activeTargetRef.current.getAttribute("data-tooltip-pos"));
        const pos = resolveTooltipPosition(
          activeTargetRef.current.getBoundingClientRect(),
          preferred
        );
        setTooltip({
          text,
          side: pos.side,
          x: pos.x,
          y: pos.y,
          open: true,
        });
      };

      if (immediate) {
        mount();
      } else {
        openTimerRef.current = window.setTimeout(mount, HOVER_DELAY_MS);
      }
    };

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const el =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-tooltip]")
          : null;
      if (!el) return;
      if (activeTargetRef.current === el) return;
      showFor(el, false);
    };

    const onPointerOut = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const current = activeTargetRef.current;
      if (!current) return;
      const related = event.relatedTarget instanceof Node ? event.relatedTarget : null;
      if (related && current.contains(related)) return;
      const next =
        related instanceof Element ? related.closest<HTMLElement>("[data-tooltip]") : null;
      if (next && next !== current) {
        showFor(next, false);
        return;
      }
      hide();
    };

    const onFocusIn = (event: FocusEvent) => {
      const el =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>("[data-tooltip]")
          : null;
      if (!el) return;
      // Show immediately for keyboard focus-visible navigation
      if (el.matches(":focus-visible")) {
        showFor(el, true);
      }
    };

    const onFocusOut = () => {
      hide();
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        hide();
      }
    };

    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("pointerout", onPointerOut, true);
    document.addEventListener("pointerdown", hide, true);
    document.addEventListener("focusin", onFocusIn, true);
    document.addEventListener("focusout", onFocusOut, true);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearPending();
      document.removeEventListener("pointerover", onPointerOver, true);
      document.removeEventListener("pointerout", onPointerOut, true);
      document.removeEventListener("pointerdown", hide, true);
      document.removeEventListener("focusin", onFocusIn, true);
      document.removeEventListener("focusout", onFocusOut, true);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  if (!tooltip) {
    return null;
  }

  return (
    <div
      role="tooltip"
      data-side={tooltip.side}
      data-state={tooltip.open ? "open" : "closed"}
      style={{ left: `${tooltip.x}px`, top: `${tooltip.y}px` }}
      className="lerniex-tooltip"
    >
      {tooltip.text}
    </div>
  );
}
