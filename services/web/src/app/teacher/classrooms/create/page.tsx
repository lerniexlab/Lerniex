"use client";

import { Button } from "@/components/ui/buttons/button";
import { Input, Textarea } from "@/components/ui/input";
import { ActionLink, Card, PageHeader } from "@/components/ui/surface";
import { ArrowLeft, Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";

export default function TeacherCreateClassroomPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [schedule, setSchedule] = useState("");
  const [description, setDescription] = useState("");

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    toast.success(`Classroom "${name}" created!`);
    router.push("/teacher/classrooms");
  };

  return (
    <div className="space-y-6">
      <ActionLink href="/teacher/classrooms" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to classrooms
      </ActionLink>

      <PageHeader
        eyebrow="Teacher · Create Classroom"
        title="Launch a new cohort"
        description="Set a schedule and invite learners to study together."
      />

      <Card>
        <form onSubmit={handleCreate} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="cls-name" className="text-sm font-medium">
                Classroom name
              </label>
              <Input
                id="cls-name"
                required
                placeholder="Distributed Systems — Spring Cohort"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="cls-sched" className="text-sm font-medium">
                Meeting schedule
              </label>
              <Input
                id="cls-sched"
                required
                placeholder="Tue & Thu · 18:00 UTC"
                value={schedule}
                onChange={(e) => setSchedule(e.target.value)}
              />
            </div>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="cls-desc" className="text-sm font-medium">
              Cohort notes
            </label>
            <Textarea
              id="cls-desc"
              placeholder="Outline weekly milestones, office hours, and prerequisites…"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <Button variant="primary" type="submit">
            <Plus className="h-4 w-4" />
            Create classroom
          </Button>
        </form>
      </Card>
    </div>
  );
}
