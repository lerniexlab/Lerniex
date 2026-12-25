"use client";

import { useTheme } from "@/components/theme-provider";

export function ThemeToggle() {
  const { resolvedTheme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
      data-tooltip={`Switch to ${isDark ? "light" : "dark"} mode`}
      data-tooltip-pos="bottom"
      onClick={toggleTheme}
      data-theme-motion="true"
      className="btn-beam-sweep group relative inline-flex h-9 shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface/95 p-1 text-foreground shadow-xs backdrop-blur-sm transition-[border-color,background-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md active:translate-y-0 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background sm:pr-3"
    >
      {/* Atmospheric Day/Night Micro-Lens */}
      <span
        data-theme-motion="true"
        className={`relative flex h-7 w-7 items-center justify-center rounded-md ring-1 transition-colors duration-350 ${
          isDark
            ? "bg-primary/15 text-primary ring-primary/30"
            : "bg-amber-500/12 text-amber-500 ring-amber-500/25"
        }`}
      >
        {/* Crisp Daylight Sun SVG */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          data-theme-motion="true"
          className={`absolute h-[18px] w-[18px] transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDark
              ? "scale-50 rotate-90 opacity-0"
              : "scale-100 rotate-0 opacity-100"
          }`}
        >
          <circle cx="12" cy="12" r="4.25" fill="currentColor" />
          <g stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="12" y1="2.25" x2="12" y2="4.25" />
            <line x1="12" y1="19.75" x2="12" y2="21.75" />
            <line x1="2.25" y1="12" x2="4.25" y2="12" />
            <line x1="19.75" y1="12" x2="21.75" y2="12" />
            <line x1="5.1" y1="5.1" x2="6.5" y2="6.5" />
            <line x1="17.5" y1="17.5" x2="18.9" y2="18.9" />
            <line x1="18.9" y1="5.1" x2="17.5" y2="6.5" />
            <line x1="6.5" y1="17.5" x2="5.1" y2="18.9" />
          </g>
        </svg>

        {/* Crisp Night Crescent Moon + 4-Point Sparkle SVG */}
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          data-theme-motion="true"
          className={`absolute h-[18px] w-[18px] transition-all duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDark
              ? "scale-100 rotate-0 opacity-100"
              : "scale-50 -rotate-90 opacity-0"
          }`}
        >
          <path
            d="M19.8 14.35A8.2 8.2 0 0 1 9.65 4.2a8.25 8.25 0 1 0 10.15 10.15Z"
            fill="currentColor"
          />
          <path
            d="M17.5 3.5 18.2 5.3 20 6 18.2 6.7 17.5 8.5 16.8 6.7 15 6 16.8 5.3Z"
            fill="currentColor"
          />
          <circle cx="20.2" cy="10.2" r="0.95" fill="currentColor" opacity="0.85" />
        </svg>
      </span>

      {/* Smooth Vertical Rolling Mode Label (sm+) */}
      <span className="relative hidden h-4 w-9 overflow-hidden text-left text-xs font-semibold tracking-tight sm:block">
        <span
          data-theme-motion="true"
          className={`flex flex-col transition-transform duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isDark ? "-translate-y-4" : "translate-y-0"
          }`}
        >
          <span className="flex h-4 items-center leading-none text-foreground">Light</span>
          <span className="flex h-4 items-center leading-none text-primary">Dark</span>
        </span>
      </span>
    </button>
  );
}
