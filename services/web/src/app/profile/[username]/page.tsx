"use client";

import { SiteLayout } from "@/components/layout/site-layout";
import { ActionLink, Badge, Card, LoadingState, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { CheckCircle2, User } from "lucide-react";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

type PublicUser = {
  id?: string;
  username?: string;
  displayName?: string | null;
  role?: string;
  status?: string;
  createdAt?: string;
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default function PublicProfilePage() {
  const params = useParams<{ username: string }>();
  const username = params?.username || "learner";
  const [profile, setProfile] = useState<PublicUser>({
    username,
    displayName: null,
  });
  const [loading, setLoading] = useState(UUID_REGEX.test(username));

  useEffect(() => {
    if (!UUID_REGEX.test(username)) {
      setLoading(false);
      return;
    }
    let active = true;
    httpClient
      .get<{ data: PublicUser }>(`/api/users/${username}`)
      .then(({ data }) => {
        if (active && data) setProfile(data);
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [username]);

  const handle = profile.username || username;

  return (
    <SiteLayout>
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <PageHeader
          eyebrow="Developer profile"
          title={profile.displayName || `@${handle}`}
          description={`@${handle} · Lerniex member`}
          actions={
            <ActionLink href="/courses" variant="framed">
              Browse Courses
            </ActionLink>
          }
        />

        {loading ? (
          <LoadingState label="Loading profile…" />
        ) : (
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {profile.role ? (
                <Badge tone="primary" className="capitalize">
                  {profile.role}
                </Badge>
              ) : (
                <Badge tone="neutral">
                  <User className="h-3 w-3" />
                  Member
                </Badge>
              )}
              {profile.status === "active" ? (
                <Badge tone="success">
                  <CheckCircle2 className="h-3 w-3" />
                  Verified Account
                </Badge>
              ) : null}
            </div>
            <p className="text-sm leading-6 text-muted-foreground">
              {profile.createdAt
                ? `Member since ${new Date(profile.createdAt).toLocaleDateString()}.`
                : "Public profile page on Lerniex."}
            </p>
          </Card>
        )}
      </div>
    </SiteLayout>
  );
}
