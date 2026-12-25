"use client";

import { AuthProvider } from "@/Providers/auth-provider";
import { TopProgressBar } from "@/components/layout/top-progress-bar";
import { ThemeProvider, useTheme } from "@/components/theme-provider";
import { GlobalTooltip } from "@/components/ui/global-tooltip";
import { Toaster } from "sonner";

function AppToaster() {
  const { resolvedTheme } = useTheme();
  return <Toaster closeButton position="bottom-right" richColors theme={resolvedTheme} />;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <TopProgressBar />
        {children}
        <AppToaster />
        <GlobalTooltip />
      </AuthProvider>
    </ThemeProvider>
  );
}
