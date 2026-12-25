import { SiteLayout } from "@/components/layout/site-layout";
import { ActionLink, Card, PageHeader } from "@/components/ui/surface";
import { Cpu, Layers3, ShieldCheck } from "lucide-react";

export default function AboutPage() {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="About Lerniex"
          title="Built for practical software mastery"
          description="Lerniex combines structured technical writing, interactive code blocks, and isolated container sandboxes so learners build real intuition—not just watch videos."
          actions={
            <ActionLink href="/register" variant="primary">
              Join Lerniex
            </ActionLink>
          }
        />

        <div className="grid gap-5 md:grid-cols-3">
          {[
            {
              icon: Cpu,
              title: "Isolated Sandboxes",
              body: "Code executes inside locked-down Fastify + Docker/Valkey workers with strict resource quotas.",
            },
            {
              icon: Layers3,
              title: "Unified Curriculum Studio",
              body: "Instructors craft rich lessons with block editors, callouts, checklists, and live code previews.",
            },
            {
              icon: ShieldCheck,
              title: "Enterprise-Ready Boundaries",
              body: "Strict API boundaries, Zod contracts, session rotation, and audit logging across every role.",
            },
          ].map(({ icon: Icon, title, body }) => (
            <Card key={title} className="space-y-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h2 className="text-lg font-semibold">{title}</h2>
              <p className="text-sm leading-6 text-muted-foreground">{body}</p>
            </Card>
          ))}
        </div>
      </div>
    </SiteLayout>
  );
}
