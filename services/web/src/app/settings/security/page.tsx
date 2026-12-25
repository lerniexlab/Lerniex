"use client";

import { useAuth } from "@/Providers/auth-provider";
import { GitHubIcon, GoogleIcon } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/buttons/button";
import { Input } from "@/components/ui/input";
import { Badge, Card, Notice, PageHeader } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { KeyRound, LoaderCircle, MailCheck } from "lucide-react";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";

export default function SecuritySettingsPage() {
  const { user } = useAuth();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [resending, setResending] = useState(false);

  const handlePasswordChange = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await httpClient.post("/api/auth/change-password", {
        currentPassword,
        newPassword,
      });
      setCurrentPassword("");
      setNewPassword("");
      toast.success("Password updated! Other sessions were revoked.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not change password.");
    } finally {
      setSaving(false);
    }
  };

  const handleResendVerification = async () => {
    setResending(true);
    try {
      await httpClient.post("/api/auth/resend-verification");
      toast.success("Verification email sent.");
    } catch (cause) {
      toast.error(cause instanceof Error ? cause.message : "Could not resend email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings · Security"
        title="Password & authentication"
        description="Keep your credentials strong and review supported sign-in methods."
      />

      {!user ? <Notice>Sign in to manage password and verification settings.</Notice> : null}

      <div className="grid gap-6 lg:grid-cols-12">
        <Card className="lg:col-span-7">
          <h2 className="mb-4 text-base font-semibold">Change password</h2>
          <form onSubmit={handlePasswordChange} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="sec-cur" className="text-sm font-medium">
                Current password
              </label>
              <Input
                id="sec-cur"
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="sec-new" className="text-sm font-medium">
                New password
              </label>
              <Input
                id="sec-new"
                type="password"
                required
                minLength={8}
                placeholder="Minimum 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
              />
            </div>
            <Button variant="primary" type="submit" disabled={saving || !user}>
              {saving ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Updating…
                </>
              ) : (
                <>
                  <KeyRound className="h-4 w-4" />
                  Update password
                </>
              )}
            </Button>
          </form>
        </Card>

        <div className="space-y-4 lg:col-span-5">
          <Card className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold">Email Verification</h3>
              <Badge tone={user?.status === "active" ? "success" : "warning"}>
                {user?.status || "Guest"}
              </Badge>
            </div>
            <p className="text-xs leading-5 text-muted-foreground">
              Need a fresh verification link for {user?.email || "your email"}?
            </p>
            <Button
              variant="framed"
              className="!min-h-8 px-3 py-1.5 text-xs"
              onClick={handleResendVerification}
              disabled={resending || !user}
            >
              <MailCheck className="h-4 w-4" />
              {resending ? "Sending…" : "Resend verification email"}
            </Button>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-sm font-semibold">OAuth Sign-In Providers</h3>
            <div className="space-y-2">
              <Button
                variant="framed"
                className="!min-h-8 w-full justify-start px-3 py-1.5 text-xs"
                onClick={() => (window.location.href = "/api/oauth/google")}
              >
                <GoogleIcon />
                Connect Google
              </Button>
              <Button
                variant="framed"
                className="!min-h-8 w-full justify-start px-3 py-1.5 text-xs"
                onClick={() => (window.location.href = "/api/oauth/github")}
              >
                <GitHubIcon />
                Connect GitHub
              </Button>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
