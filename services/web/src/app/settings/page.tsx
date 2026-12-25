"use client";

import { useAuth } from "@/Providers/auth-provider";
import { ActionLink, Badge, Card, PageHeader } from "@/components/ui/surface";
import { ArrowRight, KeyRound, MonitorSmartphone, SlidersHorizontal, User } from "lucide-react";

export default function SettingsOverviewPage() {
  const { user } = useAuth();

  return (
    <div>
      <PageHeader
        eyebrow="Account settings"
        title="Manage your account & workspace"
        description="Update your profile identity, security credentials, connected devices, and appearance."
      />

      {user ? (
        <Card className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/15 text-base font-bold uppercase text-primary">
              {(user.displayName || user.username).slice(0, 2)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-semibold">{user.displayName || user.username}</h2>
                <Badge tone="primary" className="capitalize">
                  {user.role}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">
                @{user.username} · {user.email}
              </p>
            </div>
          </div>
          <ActionLink href={`/profile/${user.username}`} variant="framed" size="sm">
            View public profile
          </ActionLink>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          {
            href: "/settings/profile",
            icon: User,
            title: "Profile Identity",
            desc: "Edit display name, username, avatar URL, or manage account deletion.",
          },
          {
            href: "/settings/security",
            icon: KeyRound,
            title: "Password & OAuth Security",
            desc: "Change password, resend verification, and view Google/GitHub login options.",
          },
          {
            href: "/settings/sessions",
            icon: MonitorSmartphone,
            title: "Active Sessions",
            desc: "Inspect signed-in devices, revoke individual tokens, or sign out everywhere.",
          },
          {
            href: "/settings/preferences",
            icon: SlidersHorizontal,
            title: "Preferences & Theme",
            desc: "Customize light/dark/system theme, editor behavior, and notification toggles.",
          },
        ].map(({ href, icon: Icon, title, desc }) => (
          <Card key={href} className="flex flex-col justify-between gap-4">
            <div>
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="text-base font-semibold">{title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{desc}</p>
            </div>
            <ActionLink href={href} variant="framed" size="sm" className="self-start">
              Open
              <ArrowRight className="h-3.5 w-3.5" />
            </ActionLink>
          </Card>
        ))}
      </div>
    </div>
  );
}
