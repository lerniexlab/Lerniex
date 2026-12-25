"use client";

import { LerniexEditor } from "@/components/editor";
import { BrandLogo } from "@/components/layout/brand-logo";
import { LinkButton } from "@/components/ui/buttons/link-button";
import { ThemeToggle } from "@/components/ui/buttons/theme-toggle";
import { Chip } from "@/components/ui/chip";
import { ArrowLeft, BookOpen } from "lucide-react";

export default function EditorPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="flex h-14 w-full items-center justify-between gap-3 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span aria-hidden="true" className="hidden h-4 w-px bg-border sm:block" />
            <Chip size="sm" tone="primary" className="hidden sm:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
              <span>Block Studio</span>
            </Chip>
          </div>
          <div className="flex items-center gap-2">
            <LinkButton
              href="/"
              variant="secondary"
              className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Home</span>
            </LinkButton>
            <LinkButton
              href="/teacher/courses"
              variant="secondary"
              className="!min-h-8 gap-1.5 px-3 py-1.5 text-xs"
            >
              <BookOpen className="h-3.5 w-3.5 text-primary" />
              <span className="hidden sm:inline">Teacher Courses</span>
              <span className="sm:hidden">Courses</span>
            </LinkButton>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="lerniex-editor-page flex-1">
        <LerniexEditor />
      </main>
    </div>
  );
}
