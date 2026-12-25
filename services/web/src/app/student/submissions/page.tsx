"use client";

import { LinkButton } from "@/components/ui/buttons/link-button";
import { Chip } from "@/components/ui/chip";
import { Dropdown, type DropdownOption } from "@/components/ui/dropdown";
import { Badge, Card, EmptyState, LoadingState, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { ArrowRight, FileCode2 } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

const STATUS_OPTIONS: DropdownOption[] = [
  { value: "all", label: "All statuses" },
  { value: "passed", label: "Passed" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
];

type SubmissionItem = {
  submissionId?: string;
  id?: string;
  problemId?: string;
  problemTitle?: string;
  language?: string;
  status?: string;
  code?: string;
  createdAt?: string;
};

export default function StudentSubmissionsPage() {
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    httpClient
      .get<{ data: SubmissionItem[] }>("/api/practical/submissions")
      .then(({ data }) => {
        if (active) setSubmissions(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (active) setSubmissions([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const visible = useMemo(() => {
    if (filter === "all") return submissions;
    return submissions.filter((s) => (s.status || "").toLowerCase() === filter);
  }, [submissions, filter]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student · Submissions"
        title="Code submissions"
        description="Review evaluated code runs, statuses, and execution feedback."
        actions={
          <Dropdown
            aria-label="Filter submissions by status"
            value={filter}
            onValueChange={setFilter}
            options={STATUS_OPTIONS}
            className="w-40"
          />
        }
      />

      {loading ? (
        <LoadingState label="Loading submission history…" />
      ) : visible.length === 0 ? (
        <EmptyState
          icon={FileCode2}
          title="No submissions found"
          description="Submit a solution inside Coding Challenges or Problems to view evaluation results here."
          action={
            <LinkButton
              href="/student/practice"
              variant="primary"
              className="!min-h-8 px-3.5 py-1.5 text-xs"
            >
              Browse Challenges
            </LinkButton>
          }
        />
      ) : (
        <div className="space-y-3">
          {visible.map((sub, idx) => {
            const id = sub.submissionId || sub.id || `sub-${idx}`;
            return (
              <Card key={id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold">Submission #{id.slice(0, 8)}</span>
                    <Badge tone={sub.status === "passed" ? "success" : "primary"}>
                      {sub.status || "submitted"}
                    </Badge>
                    <Chip size="sm">{(sub.language || "typescript").toUpperCase()}</Chip>
                  </div>
                  {sub.createdAt ? (
                    <p className="mt-1 font-mono text-xs text-muted-foreground">
                      {new Date(sub.createdAt).toLocaleString()}
                    </p>
                  ) : null}
                </div>
                <LinkButton
                  href={`/student/submissions/${id}`}
                  variant="secondary"
                  className="!min-h-8 shrink-0 gap-1.5 px-3.5 py-1.5 text-xs"
                >
                  <span>Inspect code</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </LinkButton>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
