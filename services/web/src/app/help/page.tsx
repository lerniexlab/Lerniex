"use client";

import { SiteLayout } from "@/components/layout/site-layout";
import { Input } from "@/components/ui/input";
import { ActionLink, Card, PageHeader } from "@/components/ui/surface";
import { HelpCircle, Search } from "lucide-react";
import { useMemo, useState } from "react";

const FAQS = [
  {
    q: "How do I sign in with Google, GitHub, or Email?",
    a: "Visit the Sign in or Register page and pick Google, GitHub, or register with your email and password. Email accounts receive a verification link before first sign-in.",
  },
  {
    q: "How does code execution stay safe?",
    a: "All code runs through services/api into services/sandbox using isolated containers and rate-limited Valkey queues, never directly in the browser or host filesystem.",
  },
  {
    q: "How do I become an instructor on Lerniex?",
    a: "Sign in and open Teacher Onboarding (/teacher/onboarding) to submit your experience and portfolio URL. Admins review applications in the Admin Console.",
  },
  {
    q: "Can I manage active devices and sessions?",
    a: "Yes! Open Account Settings → Active Sessions (/settings/sessions) to inspect sessions, revoke a single device, or sign out of all devices.",
  },
];

export default function HelpCenterPage() {
  const [query, setQuery] = useState("");
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? FAQS.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q)) : FAQS;
  }, [query]);

  return (
    <SiteLayout>
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Help center"
          title="Frequently asked questions"
          description="Quick answers on authentication, sandboxes, courses, and role workspaces."
          actions={
            <ActionLink href="/contact" variant="framed">
              Contact Support
            </ActionLink>
          }
        />

        <div className="mb-6">
          <label htmlFor="help-search" className="relative block">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="help-search"
              placeholder="Search help articles…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="pl-9"
            />
          </label>
        </div>

        <div className="space-y-4">
          {filtered.map((item) => (
            <Card key={item.q} className="space-y-2">
              <h2 className="flex items-center gap-2 text-base font-semibold">
                <HelpCircle className="h-4 w-4 text-primary" />
                {item.q}
              </h2>
              <p className="text-sm leading-6 text-muted-foreground">{item.a}</p>
            </Card>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
