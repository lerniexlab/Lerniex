"use client";

import { useAuth } from "@/Providers/auth-provider";
import { Button } from "@/components/ui/buttons/button";
import { Input } from "@/components/ui/input";
import { Card, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { updateUserSchema } from "@lerniex/schemas";
import { LoaderCircle, Save, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { type FormEvent, useEffect, useState } from "react";
import { toast } from "sonner";

export default function ProfileSettingsPage() {
  const router = useRouter();
  const { user, refreshUser, logout } = useAuth();
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || "");
      setUsername(user.username || "");
      setAvatarUrl(user.avatarUrl || "");
    }
  }, [user]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = updateUserSchema.safeParse({
      displayName: displayName.trim() || undefined,
      username: username.trim() || undefined,
      avatarUrl: avatarUrl.trim() ? avatarUrl.trim() : null,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message || "Please review your profile details.");
      return;
    }

    setSaving(true);
    try {
      await httpClient.patch("/api/users/me", parsed.data);
      await refreshUser();
      toast.success("Profile updated!");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm("Permanently deactivate your Lerniex account?")) return;
    setDeleting(true);
    try {
      await httpClient.delete("/api/users/me");
      await logout();
      toast.success("Account deleted.");
      router.push("/");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not delete account.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings · Profile"
        title="Public profile details"
        description="Control how your name, handle, and avatar appear across courses and submissions."
      />

      {!user ? <Notice>Sign in to load and update your live profile details.</Notice> : null}

      <Card>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="prof-name" className="text-sm font-medium">
                Display name
              </label>
              <Input
                id="prof-name"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your full name"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="prof-username" className="text-sm font-medium">
                Username
              </label>
              <Input
                id="prof-username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="username"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="prof-avatar" className="text-sm font-medium">
              Avatar URL
            </label>
            <Input
              id="prof-avatar"
              type="url"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://example.com/avatar.png"
            />
          </div>

          <Button variant="primary" type="submit" disabled={saving || !user}>
            {saving ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                Save changes
              </>
            )}
          </Button>
        </form>
      </Card>

      <Card className="border-red-500/25">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-red-600 dark:text-red-300">Danger zone</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Deactivate your account and revoke access across all workspaces.
            </p>
          </div>
          <Button variant="framed"
            className="border-red-500/40 bg-red-500/10 text-red-600 shadow-none hover:border-red-500/60 hover:bg-red-500/20 hover:shadow-none dark:text-red-300"
            onClick={handleDeleteAccount}
            disabled={deleting || !user}
          >
            <Trash2 className="h-4 w-4" />
            {deleting ? "Deleting…" : "Delete account"}
          </Button>
        </div>
      </Card>
    </div>
  );
}
