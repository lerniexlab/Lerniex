"use client";

import { ActionLink, Badge, Card, EmptyState, LoadingState, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { GraduationCap } from "lucide-react";
import { useEffect, useState } from "react";

type AdminUser = {
  id: string;
  email: string;
  username: string;
  role: string;
  status: string;
};

export default function AdminTeachersPage() {
  const [teachers, setTeachers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    httpClient
      .get<{ data: AdminUser[] }>("/api/admin/users")
      .then(({ data }) => {
        setTeachers(Array.isArray(data) ? data.filter((u) => u.role === "teacher") : []);
      })
      .catch(() => setTeachers([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Teachers"
        title="Active instructors"
        description="Manage approved teachers or review pending instructor applications."
        actions={
          <ActionLink href="/admin/teacher-applications" variant="primary" size="sm">
            Review applications
          </ActionLink>
        }
      />

      {loading ? (
        <LoadingState label="Loading teachers…" />
      ) : teachers.length === 0 ? (
        <EmptyState
          icon={GraduationCap}
          title="No teacher accounts listed yet"
          description="Approve an instructor application or promote a user from the User Directory."
          action={
            <ActionLink href="/admin/users" variant="framed" size="sm">
              Open User Directory
            </ActionLink>
          }
        />
      ) : (
        <div className="space-y-3">
          {teachers.map((t) => (
            <Card key={t.id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">@{t.username}</span>
                  <Badge tone="success">{t.status}</Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{t.email}</p>
              </div>
              <ActionLink href={`/admin/users/${t.id}`} variant="framed" size="sm">
                View account
              </ActionLink>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
