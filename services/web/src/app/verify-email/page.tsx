"use client";

import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/buttons/button";
import { Input } from "@/components/ui/input";
import { ActionLink, Notice } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { CheckCircle2, LoaderCircle, RefreshCw } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { type FormEvent, Suspense, useCallback, useEffect, useState } from "react";
import { toast } from "sonner";

function VerifyEmailInner() {
  const params = useSearchParams();
  const [userid, setUserid] = useState("");
  const [token, setToken] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState("");

  const runVerify = useCallback(async (uid: string, tok: string) => {
    setError("");
    setVerifying(true);
    try {
      await httpClient.post("/api/auth/verify-email", { userid: uid, token: tok });
      setVerified(true);
      toast.success("Email verified! Your account is active.");
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "Email verification failed.";
      setError(msg);
      toast.error(msg);
    } finally {
      setVerifying(false);
    }
  }, []);

  useEffect(() => {
    const qUserId = params.get("userId") || params.get("userid") || "";
    const qToken = params.get("token") || "";
    if (qUserId) setUserid(qUserId);
    if (qToken) setToken(qToken);
    if (qUserId && qToken) {
      void runVerify(qUserId, qToken);
    }
  }, [params, runVerify]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    void runVerify(userid.trim(), token.trim());
  };

  const handleResend = async () => {
    setResending(true);
    try {
      await httpClient.post("/api/auth/resend-verification");
      toast.success("Verification email resent.");
    } catch (cause) {
      toast.error(
        cause instanceof Error
          ? cause.message
          : "Sign in first or register again to resend verification.",
      );
    } finally {
      setResending(false);
    }
  };

  if (verified) {
    return (
      <div className="space-y-5 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <Notice tone="success">
          Your email has been verified. You can now sign in and access your workspace.
        </Notice>
        <ActionLink href="/login" variant="primary" className="w-full">
          Continue to Sign in
        </ActionLink>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {error ? <Notice tone="error">{error}</Notice> : null}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="verify-uid" className="text-sm font-medium">
            User ID
          </label>
          <Input
            id="verify-uid"
            required
            placeholder="UUID from verification email"
            value={userid}
            onChange={(e) => setUserid(e.target.value)}
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="verify-token" className="text-sm font-medium">
            Verification token
          </label>
          <Input
            id="verify-token"
            required
            placeholder="Paste verification token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
          />
        </div>

        <Button variant="primary" type="submit" className="w-full" disabled={verifying}>
          {verifying ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Verifying email…
            </>
          ) : (
            "Verify email address"
          )}
        </Button>
      </form>

      <Button variant="framed"
        className="w-full"
        onClick={handleResend}
        disabled={resending}
      >
        <RefreshCw className={`h-4 w-4 ${resending ? "animate-spin" : ""}`} />
        Resend verification email
      </Button>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <AuthShell
      eyebrow="Email verification"
      title="Verify your account"
      subtitle="Confirm your email address to unlock full Lerniex access."
    >
      <Suspense fallback={<div className="h-44 animate-pulse rounded-xl bg-muted" />}>
        <VerifyEmailInner />
      </Suspense>
    </AuthShell>
  );
}
