"use client";

import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { Toaster } from "sonner";

function AppToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster closeButton position="bottom-right" richColors theme={resolvedTheme} />;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      {children}
      <AppToaster />
    </ThemeProvider>
  );
}
