import { AppShell } from "@/components/layout/app-shell";
import type { ReactNode } from "react";

export default function TeacherLayout({ children }: { children: ReactNode }) {
  return <AppShell panel="teacher">{children}</AppShell>;
}
