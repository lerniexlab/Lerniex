"use client";

import { Button } from "@/components/ui/buttons/button";
import { Badge, Card, EmptyState, PageHeader } from "@/components/ui/surface";
import { Bell, CheckCheck } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const INITIAL_NOTIFICATIONS = [
  {
    id: "n-1",
    title: "New sandbox runtime available",
    body: "TypeScript 5.5 and Node 22 containers are live in Practice & Problems.",
    time: "2h ago",
    unread: true,
  },
  {
    id: "n-2",
    title: "Checkpoint reminder",
    body: "TypeScript Systems Checkpoint is open for attempts this week.",
    time: "1d ago",
    unread: true,
  },
];

export default function StudentNotificationsPage() {
  const [items, setItems] = useState(INITIAL_NOTIFICATIONS);

  const markAllRead = () => {
    setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
    toast.success("All notifications marked as read.");
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Student · Notifications"
        title="Activity & alerts"
        description="Stay informed on classroom announcements, evaluation status, and checkpoints."
        actions={
          <Button
            type="button"
            variant="secondary"
            className="!min-h-8 gap-1.5 px-3.5 py-1.5 text-xs"
            onClick={markAllRead}
          >
            <CheckCheck className="h-4 w-4" />
            Mark all read
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={Bell}
          title="You're all caught up"
          description="New announcements and submission updates will appear here."
        />
      ) : (
        <div className="space-y-3">
          {items.map((n) => (
            <Card key={n.id} className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{n.title}</span>
                  {n.unread ? <Badge tone="primary">New</Badge> : null}
                </div>
                <p className="text-sm text-muted-foreground">{n.body}</p>
              </div>
              <span className="text-xs text-muted-foreground">{n.time}</span>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
