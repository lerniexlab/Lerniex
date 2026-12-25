"use client";

import { Button } from "@/components/ui/buttons/button";
import { Switch } from "@/components/ui/buttons/toggle-button";
import { Input } from "@/components/ui/input";
import { ActionLink, Card, PageHeader } from "@/components/ui/surface";
import { ArrowLeft, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";

export default function TeacherCreateAssessmentPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [duration, setDuration] = useState("45");
  const [passingScore, setPassingScore] = useState("75");
  const [randomize, setRandomize] = useState(true);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    toast.success(`Assessment "${title}" created!`);
    router.push("/teacher/assessments");
  };

  return (
    <div className="space-y-6">
      <ActionLink href="/teacher/assessments" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to assessments
      </ActionLink>

      <PageHeader
        eyebrow="Teacher · Create Assessment"
        title="New timed checkpoint"
        description="Configure duration, passing threshold, and randomization."
      />

      <Card>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="asm-title" className="text-sm font-medium">
              Assessment title
            </label>
            <Input
              id="asm-title"
              required
              placeholder="PostgreSQL Indexing Mastery Check"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="asm-dur" className="text-sm font-medium">
                Duration (minutes)
              </label>
              <Input
                id="asm-dur"
                type="number"
                min={5}
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="asm-pass" className="text-sm font-medium">
                Passing score (%)
              </label>
              <Input
                id="asm-pass"
                type="number"
                min={1}
                max={100}
                value={passingScore}
                onChange={(e) => setPassingScore(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border p-4">
            <div>
              <p className="text-sm font-semibold">Randomize question order</p>
              <p className="text-xs text-muted-foreground">Shuffle items per learner attempt.</p>
            </div>
            <Switch checked={randomize} onCheckedChange={setRandomize} ariaLabel="Randomize questions" />
          </div>

          <Button variant="primary" type="submit">
            <Plus className="h-4 w-4" />
            Save assessment
          </Button>
        </form>
      </Card>
    </div>
  );
}
