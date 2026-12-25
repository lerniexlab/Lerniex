"use client";

import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/buttons/button";
import { Input } from "@/components/ui/input";
import { ActionLink, Notice } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { KeyRound, LoaderCircle } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useEffect, useState } from "react";
import { toast } from "sonner";

function ResetPasswordForm() {
  const params = useSearchParams();
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const queryToken = params.get("token");
    if (queryToken) setToken(queryToken);
  }, [params]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    try {
      await httpClient.post("/api/auth/reset-password", {
        token: token.trim(),
        newPassword,
      });
      setDone(true);
      toast.success("Password updated! You can now sign in.");
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "Could not reset password.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="space-y-4 text-center">
        <Notice tone="success">Your password has been reset successfully.</Notice>
        <ActionLink href="/login" variant="primary" className="w-full">
          Continue to Sign in
        </ActionLink>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error ? <Notice tone="error">{error}</Notice> : null}

      <div className="space-y-1.5">
        <label htmlFor="reset-token" className="text-sm font-medium">
          Reset token
        </label>
        <Input
          id="reset-token"
          required
          placeholder="Paste your reset token"
          value={token}
          onChange={(e) => setToken(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="reset-new-pw" className="text-sm font-medium">
          New password
        </label>
        <Input
          id="reset-new-pw"
          type="password"
          required
          minLength={8}
          placeholder="Minimum 8 characters"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
        />
      </div>

      <div className="space-y-1.5">
        <label htmlFor="reset-confirm-pw" className="text-sm font-medium">
          Confirm new password
        </label>
        <Input
          id="reset-confirm-pw"
          type="password"
          required
          minLength={8}
          placeholder="Repeat your new password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
        />
      </div>

      <Button variant="primary" type="submit" className="w-full" disabled={submitting}>
        {submitting ? (
          <>
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Updating password…
          </>
        ) : (
          <>
            <KeyRound className="h-4 w-4" />
            Reset password
          </>
        )}
      </Button>
    </form>
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      eyebrow="Password reset"
      title="Set a new password"
      subtitle="Enter the reset token from your email and choose a strong new password."
    >
      <Suspense fallback={<div className="h-48 animate-pulse rounded-xl bg-muted" />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
