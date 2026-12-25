"use client";

import { Input } from "@/components/ui/input";
import { ActionLink, Badge, Card, EmptyState, LoadingState, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { Search, Users } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

type AdminUser = {
  id: string;
  email: string;
  username: string;
  displayName?: string | null;
  role: string;
  status: string;
  createdAt?: string;
};

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    httpClient
      .get<{ data: AdminUser[] }>("/api/admin/users")
      .then(({ data }) => {
        setUsers(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        setUsers([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q
      ? users.filter((u) =>
          `${u.email} ${u.username} ${u.role} ${u.status}`.toLowerCase().includes(q),
        )
      : users;
  }, [users, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Users"
        title="User directory"
        description="Search accounts, review verification statuses, and adjust permissions."
      />

      <div className="max-w-sm">
        <label htmlFor="admin-user-search" className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="admin-user-search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by email, username, role…"
            className="pl-9"
          />
        </label>
      </div>

      {loading ? (
        <LoadingState label="Loading user directory…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Either no users match your filter or admin credentials are required."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((u) => (
            <Card key={u.id} className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold">@{u.username}</span>
                  <Badge tone="primary" className="capitalize">
                    {u.role}
                  </Badge>
                  <Badge tone={u.status === "active" ? "success" : "warning"}>
                    {u.status}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{u.email}</p>
              </div>
              <ActionLink href={`/admin/users/${u.id}`} variant="framed" size="sm">
                Manage user
              </ActionLink>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
