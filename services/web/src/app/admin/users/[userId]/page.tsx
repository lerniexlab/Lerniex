"use client";

import { Button } from "@/components/ui/buttons/button";
import { Select } from "@/components/ui/input";
import { ActionLink, Badge, Card, EmptyState, LoadingState, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { userRolesSchema, userStatusSchema } from "@lerniex/schemas";
import { ArrowLeft, Save, UserX } from "lucide-react";
import { useParams } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";

type UserDetail = {
  userId?: string;
  id?: string;
  username?: string;
  email?: string;
  displayName?: string | null;
  role?: "student" | "teacher" | "admin";
  status?: "active" | "pending_verification" | "suspended" | "deleted";
};

export default function AdminUserDetailPage() {
  const params = useParams<{ userId: string }>();
  const userId = params?.userId || "";
  const [user, setUser] = useState<UserDetail | null>(null);
  const [role, setRole] = useState<"student" | "teacher" | "admin">("student");
  const [status, setStatus] = useState<"active" | "pending_verification" | "suspended" | "deleted">("active");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    Promise.allSettled([
      httpClient.get<{ data: UserDetail }>(`/api/users/${userId}`),
      httpClient.get<{ data: { roles?: string[]; role?: string } }>(`/api/users/${userId}/roles`),
    ])
      .then(([uRes, rRes]) => {
        if (uRes.status === "fulfilled" && uRes.value.data) {
          setUser(uRes.value.data);
          if (uRes.value.data.status) setStatus(uRes.value.data.status);
          if (uRes.value.data.role) setRole(uRes.value.data.role);
        } else {
          setUser(null);
        }
        if (rRes.status === "fulfilled" && rRes.value.data) {
          const r = rRes.value.data.roles?.[0] || rRes.value.data.role;
          if (r === "student" || r === "teacher" || r === "admin") setRole(r);
        }
      })
      .finally(() => setLoading(false));
  }, [userId]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const rolesParsed = userRolesSchema.safeParse({ roles: [role] });
    const statusParsed = userStatusSchema.safeParse({ status });
    if (!rolesParsed.success || !statusParsed.success) {
      toast.error("Invalid role or status selection.");
      return;
    }

    setSaving(true);
    try {
      await Promise.all([
        httpClient.put(`/api/users/${userId}/roles`, rolesParsed.data),
        httpClient.patch(`/api/users/${userId}/status`, statusParsed.data),
      ]);
      toast.success("User role & status updated!");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update user permissions.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState label="Loading user profile…" />;

  if (!user) {
    return (
      <div className="space-y-6">
        <ActionLink href="/admin/users" variant="framed" size="sm">
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to users
        </ActionLink>
        <EmptyState
          icon={UserX}
          title="User not found"
          description="Verify the user ID or sign in with administrator permissions."
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <ActionLink href="/admin/users" variant="framed" size="sm">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to users
      </ActionLink>

      <PageHeader
        eyebrow="Admin · User Detail"
        title={user?.displayName || `@${user?.username || userId.slice(0, 8)}`}
        description={user?.email || `User ID: ${userId}`}
        actions={<Badge tone="primary">{role}</Badge>}
      />

      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="adm-role" className="text-sm font-medium">
                Assigned Role
              </label>
              <Select
                id="adm-role"
                value={role}
                onChange={(e) => setRole(e.target.value as typeof role)}
              >
                <option value="student">Student</option>
                <option value="teacher">Teacher</option>
                <option value="admin">Admin</option>
              </Select>
            </div>
            <div className="space-y-1.5">
              <label htmlFor="adm-status" className="text-sm font-medium">
                Account Status
              </label>
              <Select
                id="adm-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as typeof status)}
              >
                <option value="active">Active</option>
                <option value="pending_verification">Pending Verification</option>
                <option value="suspended">Suspended</option>
                <option value="deleted">Deleted</option>
              </Select>
            </div>
          </div>

          <Button variant="primary" type="submit" disabled={saving}>
            <Save className="h-4 w-4" />
            {saving ? "Saving…" : "Update permissions"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
