"use client";

import { useAuth } from "@/Providers/auth-provider";
import { AuthShell } from "@/components/auth/auth-shell";
import { ActionLink, LoadingState, Notice } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { CheckCircle2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";

function OAuthCallbackInner() {
  const params = useSearchParams();
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [status, setStatus] = useState<"loading" | "success" | "error">("loading");
  const [message, setMessage] = useState("Completing authentication with provider…");

  useEffect(() => {
    const errorParam = params.get("error");
    const code = params.get("code");
    const provider =
      params.get("provider") || (params.get("scope")?.includes("google") ? "google" : "github");
    const codeVerifier = params.get("code_verifier") || params.get("state") || "";
    const nonce = params.get("nonce") || undefined;

    if (errorParam) {
      setStatus("error");
      setMessage(params.get("error_description") || `OAuth error: ${errorParam}`);
      return;
    }

    if (!code) {
      setStatus("error");
      setMessage("Missing authorization code in callback URL.");
      return;
    }

    httpClient
      .post(`/api/oauth/${provider}/callback`, {
        code,
        codeVerifier: codeVerifier || code,
        nonce,
      })
      .then(async () => {
        await refreshUser();
        setStatus("success");
        setMessage("Signed in successfully! Redirecting to your dashboard…");
        setTimeout(() => router.push("/student"), 900);
      })
      .catch((cause) => {
        setStatus("error");
        setMessage(
          cause instanceof Error
            ? cause.message
            : "OAuth code exchange failed. Verify provider credentials in services/api.",
        );
      });
  }, [params, refreshUser, router]);

  if (status === "loading") {
    return <LoadingState label={message} />;
  }

  if (status === "success") {
    return (
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-300">
          <CheckCircle2 className="h-6 w-6" />
        </div>
        <Notice tone="success">{message}</Notice>
        <ActionLink href="/student" variant="primary" className="w-full">
          Go to Dashboard
        </ActionLink>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Notice tone="error">{message}</Notice>
      <div className="flex flex-col gap-2.5 sm:flex-row">
        <ActionLink href="/login" variant="primary" className="flex-1">
          Try Sign in again
        </ActionLink>
        <ActionLink href="/" variant="framed" className="flex-1">
          Back Home
        </ActionLink>
      </div>
    </div>
  );
}

export default function OAuthCallbackPage() {
  return (
    <AuthShell
      eyebrow="OAuth callback"
      title="Signing you in"
      subtitle="Exchanging your Google or GitHub authorization code securely."
    >
      <Suspense fallback={<LoadingState label="Checking OAuth callback…" />}>
        <OAuthCallbackInner />
      </Suspense>
    </AuthShell>
  );
}
