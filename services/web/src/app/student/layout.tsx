import { AppShell } from "@/components/layout/app-shell";
import type { ReactNode } from "react";

export default function StudentLayout({ children }: { children: ReactNode }) {
  return <AppShell panel="student">{children}</AppShell>;
}
