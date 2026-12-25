"use client";

import { AuthDivider, AuthShell, OAuthButtons, PasswordInput } from "@/components/auth/auth-shell";
import { Button } from "@/components/ui/buttons/button";
import { Input } from "@/components/ui/input";
import { ActionLink, Notice } from "@/components/ui/surface";
import { httpClient } from "@/lib/http-client";
import { zodResolver } from "@hookform/resolvers/zod";
import { registerFormSchema, type RegisterFormInput } from "@lerniex/schemas";
import { ArrowRight, LoaderCircle, MailCheck } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

function getPasswordStrength(value: string) {
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^a-zA-Z0-9]/.test(value)) score += 1;

  const labels = ["Too short", "Weak", "Fair", "Good", "Strong"] as const;
  return {
    score,
    label: value.length === 0 ? "Minimum 8 characters" : labels[score] ?? "Weak",
  };
}

export default function RegisterPage() {
  const [submitError, setSubmitError] = useState("");
  const [createdEmail, setCreatedEmail] = useState("");

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormInput>({
    resolver: zodResolver(registerFormSchema),
    defaultValues: {
      name: "",
      username: "",
      email: "",
      password: "",
      acceptedTerms: false,
    },
  });

  const password = watch("password", "");
  const strength = useMemo(() => getPasswordStrength(password), [password]);

  const onSubmit = async (data: RegisterFormInput) => {
    setSubmitError("");

    try {
      await httpClient.post("/api/auth/register", {
        name: data.name,
        username: data.username,
        email: data.email,
        password: data.password,
      });
      setCreatedEmail(data.email);
      toast.success("Account created! Check your email to verify.");
    } catch (cause) {
      const msg = cause instanceof Error ? cause.message : "Registration failed.";
      setSubmitError(msg);
      toast.error(msg);
    }
  };

  if (createdEmail) {
    return (
      <AuthShell
        eyebrow="Verify email"
        title="Check your inbox"
        subtitle={`We sent a verification link to ${createdEmail}.`}
      >
        <div className="space-y-6 text-center">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-primary/25 bg-primary/10 text-primary">
            <MailCheck className="h-6 w-6" />
          </div>
          <p className="text-sm leading-6 text-muted-foreground">
            Open the verification link from your email, or paste your verification token on the
            verification page to activate your account.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <ActionLink href="/verify-email" variant="primary" className="flex-1">
              Enter verification token
            </ActionLink>
            <ActionLink href="/login" variant="framed" className="flex-1">
              Go to Sign in
            </ActionLink>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join Lerniex with Google, GitHub, or your email."
    >
      <div className="space-y-5">
        <OAuthButtons actionLabel="Sign up" />

        <AuthDivider label="or" />

        {submitError ? (
          <Notice tone="error" className="text-xs leading-5">
            {submitError}
          </Notice>
        ) : null}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          <div className="grid gap-3.5 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="block text-sm font-medium text-foreground">
                Full name
              </label>
              <Input
                id="reg-name"
                autoComplete="name"
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? "reg-name-error" : undefined}
                placeholder="Riya Sharma"
                {...register("name")}
              />
              {errors.name ? (
                <p id="reg-name-error" className="text-xs font-medium text-red-500">
                  {errors.name.message}
                </p>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-username" className="block text-sm font-medium text-foreground">
                Username
              </label>
              <Input
                id="reg-username"
                autoComplete="username"
                aria-invalid={Boolean(errors.username)}
                aria-describedby={errors.username ? "reg-username-error" : undefined}
                placeholder="riya_cs26"
                {...register("username")}
              />
              {errors.username ? (
                <p id="reg-username-error" className="text-xs font-medium text-red-500">
                  {errors.username.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="reg-email" className="block text-sm font-medium text-foreground">
              Email
            </label>
            <Input
              id="reg-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? "reg-email-error" : undefined}
              placeholder="name@college.edu"
              {...register("email")}
            />
            {errors.email ? (
              <p id="reg-email-error" className="text-xs font-medium text-red-500">
                {errors.email.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="reg-password" className="block text-sm font-medium text-foreground">
                Password
              </label>
              <span className="font-mono text-[10.5px] text-muted-foreground">
                {strength.label}
              </span>
            </div>
            <PasswordInput
              id="reg-password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? "reg-password-error" : undefined}
              placeholder="Minimum 8 characters"
              {...register("password")}
            />
            <div className="grid grid-cols-4 gap-1.5 pt-0.5" aria-hidden="true">
              {[1, 2, 3, 4].map((segment) => (
                <span
                  key={segment}
                  className={`h-1 rounded-full transition-colors duration-200 ${
                    password.length > 0 && strength.score >= segment
                      ? strength.score >= 3
                        ? "bg-primary"
                        : "bg-amber-500"
                      : "bg-muted"
                  }`}
                />
              ))}
            </div>
            {errors.password ? (
              <p id="reg-password-error" className="text-xs font-medium text-red-500">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <div className="space-y-1.5">
            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-muted-foreground select-none">
              <input
                type="checkbox"
                aria-invalid={Boolean(errors.acceptedTerms)}
                aria-describedby={errors.acceptedTerms ? "reg-terms-error" : undefined}
                {...register("acceptedTerms")}
                className="h-4 w-4 shrink-0 rounded border border-border accent-primary"
              />
              <span>
                I accept the{" "}
                <Link href="/terms" className="font-medium text-foreground underline-offset-2 hover:underline">
                  Terms
                </Link>{" "}
                &amp;{" "}
                <Link href="/privacy" className="font-medium text-foreground underline-offset-2 hover:underline">
                  Privacy Policy
                </Link>
              </span>
            </label>
            {errors.acceptedTerms ? (
              <p id="reg-terms-error" className="text-xs font-medium text-red-500">
                {errors.acceptedTerms.message}
              </p>
            ) : null}
          </div>

          <Button
            variant="primary"
            type="submit"
            className="min-h-12 w-full px-6 py-3"
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <LoaderCircle className="h-4 w-4 animate-spin" />
                <span>Creating account…</span>
              </>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </Button>
        </form>

        <p className="border-t border-border/70 pt-4 text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
