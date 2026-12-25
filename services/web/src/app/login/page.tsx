"use client";

import { useAuth } from "@/Providers/auth-provider";
import { AuthDivider, AuthShell, OAuthButtons, PasswordInput } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/buttons/button";
import { Input } from "@/components/ui/input";
import { Notice } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { loginSchema } from "@lerniex/schemas";
import { ArrowRight, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";
import { toast } from "sonner";

export default function LoginPage() {
  const router = useRouter();
  const { refreshUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const parsed = loginSchema.safeParse({ email: email.trim(), password });

    if (!parsed.success) {
      const nextErrors: { email?: string; password?: string } = {};
      for (const issue of parsed.error.issues) {
        if (issue.path[0] === "email") nextErrors.email = issue.message;
        if (issue.path[0] === "password") nextErrors.password = issue.message;
      }
      setFieldErrors(nextErrors);
      return;
    }

    const trimmedEmail = parsed.data.email;

    setFieldErrors({});
    setError("");
    setSubmitting(true);

    try {
      await httpClient.post("/api/auth/login", {
        email: trimmedEmail,
        password,
        rememberMe,
      });
      const user = await refreshUser();
      toast.success("Welcome back to Lerniex!");
      const target =
        user?.role === "admin" ? "/admin" : user?.role === "teacher" ? "/teacher" : "/student";
      router.push(target);
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "Could not sign in.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Sign in with Google, GitHub, or your email.">
      <div className="space-y-5">
        <OAuthButtons actionLabel="Continue" />

        <AuthDivider label="or" />

        {error ? (
          <Notice tone="error" className="text-xs leading-5">
            {error}
          </Notice>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="login-email" className="block text-sm font-medium text-foreground">
              Email
            </label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              required
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              placeholder="name@college.edu"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
            />
            {fieldErrors.email ? (
              <p id="login-email-error" className="text-xs font-medium text-red-500">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="login-password" className="block text-sm font-medium text-foreground">
                Password
              </label>
              <Link
                href="/forgot-password"
                className="text-xs font-medium text-primary transition-colors hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <PasswordInput
              id="login-password"
              autoComplete="current-password"
              required
              aria-invalid={Boolean(fieldErrors.password)}
              aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
              placeholder="Enter password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (fieldErrors.password) {
                  setFieldErrors((prev) => ({ ...prev, password: undefined }));
                }
              }}
            />
            {fieldErrors.password ? (
              <p id="login-password-error" className="text-xs font-medium text-red-500">
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-xs text-muted-foreground select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="h-4 w-4 rounded border border-border accent-primary"
            />
            <span>Keep me signed in</span>
          </label>

          <Button
            variant="primary"
            type="submit"
            className="min-h-12 w-full px-6 py-3 text-sm"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                <span>Signing in…</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <p className="border-t border-border/70 pt-4 text-center text-sm text-muted-foreground">
          New to Lerniex?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
