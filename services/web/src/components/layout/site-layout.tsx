import { Navbar } from "@/components/layout/navbar";
import type { ReactNode } from "react";

export function SiteLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />
      <main className="min-w-0 flex-1 overflow-x-clip">{children}</main>
    </div>
  );
}
