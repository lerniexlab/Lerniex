import { AppShell } from "@/components/layout/app-shell";
import type { ReactNode } from "react";

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return <AppShell panel="settings">{children}</AppShell>;
}
