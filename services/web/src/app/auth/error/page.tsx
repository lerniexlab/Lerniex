"use client";

import { AuthShell } from "@/components/auth/auth-shell";
import { ActionLink, Notice } from "@/components/ui/surface";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";

function AuthErrorInner() {
  const params = useSearchParams();
  const reason = params.get("error") || "Authentication could not be completed.";

  return (
    <div className="space-y-5">
      <Notice tone="error">{reason}</Notice>
      <p className="text-sm leading-6 text-muted-foreground">
        If you cancelled Google or GitHub sign-in, or if your session expired, you can retry
        below or sign in using your email and password.
      </p>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <ActionLink href="/login" variant="primary" className="flex-1">
          Return to Sign in
        </ActionLink>
        <ActionLink href="/help" variant="framed" className="flex-1">
          Visit Help Center
        </ActionLink>
      </div>
    </div>
  );
}

export default function AuthErrorPage() {
  return (
    <AuthShell
      eyebrow="Authentication notice"
      title="Unable to sign in"
      subtitle="Something interrupted the authentication flow."
    >
      <Suspense fallback={<div className="h-32 animate-pulse rounded-xl bg-muted" />}>
        <AuthErrorInner />
      </Suspense>
    </AuthShell>
  );
}
