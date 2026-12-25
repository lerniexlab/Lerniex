"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useRef, useState } from "react";

function normalizeRouteKey(pathname: string, search: string): string {
  const cleanPath = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  const cleanSearch = search.startsWith("?") ? search.slice(1) : search;
  return `${cleanPath}?${cleanSearch}`;
}

function TopProgressBarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const routeKey = normalizeRouteKey(pathname || "/", searchParams?.toString() ?? "");

  const [progress, setProgress] = useState(0);
  const [visible, setVisible] = useState(false);
  const [animateWidth, setAnimateWidth] = useState(true);

  const timersRef = useRef<number[]>([]);
  const rafsRef = useRef<number[]>([]);
  const intervalRef = useRef<number | null>(null);
  const lastRouteRef = useRef(routeKey);
  const isNavigatingRef = useRef(false);
  const navTokenRef = useRef(0);

  const clearAllScheduled = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];

    for (const id of rafsRef.current) {
      window.cancelAnimationFrame(id);
    }
    rafsRef.current = [];

    if (intervalRef.current !== null) {
      window.clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const addTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const complete = useCallback(() => {
    isNavigatingRef.current = false;
    navTokenRef.current += 1;
    clearAllScheduled();

    setVisible(true);
    setAnimateWidth(true);

    // Ensure width transition to 100% runs even if bar started at 0% on programmatic navigation
    const rafId = window.requestAnimationFrame(() => {
      setProgress(100);
    });
    rafsRef.current.push(rafId);

    // Wait for width transition (220ms) to finish before fading out
    addTimeout(() => {
      setVisible(false);
      addTimeout(() => {
        setAnimateWidth(false);
        setProgress(0);
      }, 200);
    }, 240);
  }, [addTimeout, clearAllScheduled]);

  const start = useCallback(() => {
    clearAllScheduled();
    isNavigatingRef.current = true;
    navTokenRef.current += 1;
    const token = navTokenRef.current;

    setAnimateWidth(false);
    setProgress(0);
    setVisible(true);

    // Glide cleanly once transition is re-enabled; guarded by token so complete() never gets overwritten
    const raf1 = window.requestAnimationFrame(() => {
      const raf2 = window.requestAnimationFrame(() => {
        if (!isNavigatingRef.current || navTokenRef.current !== token) return;
        setAnimateWidth(true);
        setProgress(28);
      });
      rafsRef.current.push(raf2);
    });
    rafsRef.current.push(raf1);

    // Asymptotically approach 90% without finishing early while slow/dev routes load
    intervalRef.current = window.setInterval(() => {
      if (!isNavigatingRef.current || navTokenRef.current !== token) return;
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return Number((prev + (90 - prev) * 0.14).toFixed(1));
      });
    }, 180);

    // Long fallback only for aborted navigations so normal slow loads never complete prematurely
    addTimeout(() => {
      if (isNavigatingRef.current && navTokenRef.current === token) {
        complete();
      }
    }, 15000);
  }, [addTimeout, clearAllScheduled, complete]);

  // Finish bar as soon as Next.js commits the new route
  useEffect(() => {
    if (lastRouteRef.current !== routeKey) {
      lastRouteRef.current = routeKey;
      complete();
    }
  }, [routeKey, complete]);

  // Capture link clicks & history navigation
  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }

      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!anchor) return;
      if (anchor.getAttribute("aria-disabled") === "true") return;

      const targetAttr = anchor.getAttribute("target");
      if (targetAttr && targetAttr !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href") ?? "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:") || href.startsWith("tel:")) {
        return;
      }

      try {
        const nextUrl = new URL(href, window.location.href);
        if (nextUrl.origin !== window.location.origin) return;
        const nextKey = normalizeRouteKey(nextUrl.pathname, nextUrl.search);
        if (nextKey === lastRouteRef.current) return;
        start();
      } catch {
        // Ignore invalid URLs
      }
    };

    const onPopState = () => {
      const nextKey = normalizeRouteKey(window.location.pathname, window.location.search);
      if (nextKey !== lastRouteRef.current) {
        start();
      }
    };

    document.addEventListener("click", onDocumentClick, { capture: true });
    window.addEventListener("popstate", onPopState);

    return () => {
      document.removeEventListener("click", onDocumentClick, { capture: true });
      window.removeEventListener("popstate", onPopState);
      clearAllScheduled();
    };
  }, [clearAllScheduled, start]);

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 top-0 z-[100] h-[2px] transition-opacity duration-200 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      <div
        className={`h-full bg-primary ${
          animateWidth ? "transition-[width] duration-200 ease-out" : "transition-none"
        }`}
        style={{ width: `${progress}%` }}
      />
    </div>
  );
}

export function TopProgressBar() {
  return (
    <Suspense fallback={null}>
      <TopProgressBarInner />
    </Suspense>
  );
}
