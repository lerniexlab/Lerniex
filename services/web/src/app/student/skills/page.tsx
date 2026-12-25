import { Badge, Card, PageHeader } from "@/components/ui/surface";
import { Sparkles } from "lucide-react";

const SKILLS = [
  { name: "TypeScript & Type Contracts", level: "Proficient", score: 88 },
  { name: "Fastify & REST Architecture", level: "Intermediate", score: 74 },
  { name: "PostgreSQL Query Tuning", level: "Intermediate", score: 69 },
  { name: "Production Debugging & Testing", level: "Advanced", score: 91 },
];

export default function StudentSkillsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student · Skills"
        title="Verified skill matrix"
        description="Competency profile derived from sandbox runs, lesson progress, and checkpoints."
      />

      <div className="grid gap-4 sm:grid-cols-2">
        {SKILLS.map((skill) => (
          <Card key={skill.name} className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-sm font-semibold">
                <Sparkles className="h-4 w-4 text-primary" />
                {skill.name}
              </span>
              <Badge tone="primary">{skill.level}</Badge>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-primary"
                style={{ width: `${skill.score}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground">Mastery index: {skill.score} / 100</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
