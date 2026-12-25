"use client";

import { AuthShell } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/buttons/button";
import { Input } from "@/components/ui/input";
import { ActionLink, Notice } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { LoaderCircle, Mail } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [sentMessage, setSentMessage] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await httpClient.post<{ message?: string }>("/api/auth/forgot-password", {
        email: email.trim(),
      });
      const msg =
        res.message ||
        "If an account with that email exists, password reset instructions have been sent.";
      setSentMessage(msg);
      toast.success("Reset instructions dispatched.");
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "Could not send reset request.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell
      eyebrow="Password recovery"
      title="Forgot your password?"
      subtitle="Enter your account email and we will send password reset instructions."
    >
      <div className="space-y-4">
        {error ? <Notice tone="error">{error}</Notice> : null}
        {sentMessage ? <Notice tone="success">{sentMessage}</Notice> : null}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="forgot-email" className="text-sm font-medium">
              Email address
            </label>
            <Input
              id="forgot-email"
              type="email"
              required
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <Button variant="primary" type="submit" className="w-full" disabled={submitting}>
            {submitting ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Sending instructions…
              </>
            ) : (
              <>
                <Mail className="h-4 w-4" />
                Send reset link
              </>
            )}
          </Button>
        </form>

        <div className="flex items-center justify-between pt-2 text-xs">
          <Link href="/login" className="font-medium text-primary hover:underline">
            Back to Sign in
          </Link>
          <ActionLink href="/reset-password" variant="framed" size="sm">
            Have a token?
          </ActionLink>
        </div>
      </div>
    </AuthShell>
  );
}
