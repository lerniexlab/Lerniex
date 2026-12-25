import { ActionLink, Badge, Card, PageHeader } from "@/components/ui/surface";
import { Award } from "lucide-react";

const RESULTS = [
  {
    id: "res-1",
    title: "TypeScript Systems Checkpoint",
    date: "Dec 2026",
    score: 92,
    grade: "Passed",
  },
  {
    id: "res-2",
    title: "Sliding Window Debugging Sprint",
    date: "Dec 2026",
    score: 86,
    grade: "Passed",
  },
];

export default function StudentResultsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student · Results"
        title="Assessment results & transcripts"
        description="Verified scores from completed checkpoints and practical sprints."
        actions={
          <ActionLink href="/student/assessments" variant="framed" size="sm">
            View Assessments
          </ActionLink>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {RESULTS.map((res) => (
          <Card key={res.id} className="flex items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Award className="h-4 w-4 text-primary" />
                <h2 className="text-base font-semibold">{res.title}</h2>
              </div>
              <p className="text-xs text-muted-foreground">Completed {res.date}</p>
            </div>
            <div className="text-right">
              <p className="text-2xl font-bold text-primary">{res.score}%</p>
              <Badge tone="success">{res.grade}</Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
