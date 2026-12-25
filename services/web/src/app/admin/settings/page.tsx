"use client";

import { Button } from "@/components/ui/buttons/button";
import { Switch } from "@/components/ui/buttons/toggle-button";
import { Card, PageHeader } from "@/components/ui/surface";
import { Save } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function AdminSettingsPage() {
  const [allowRegistration, setAllowRegistration] = useState(true);
  const [requireEmailVerify, setRequireEmailVerify] = useState(true);
  const [enableGoogleOAuth, setEnableGoogleOAuth] = useState(true);
  const [enableGitHubOAuth, setEnableGitHubOAuth] = useState(true);
  const [sandboxStrictMode, setSandboxStrictMode] = useState(true);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Admin · Settings"
        title="Platform configuration"
        description="Control authentication providers, registration rules, and sandbox safety policies."
        actions={
          <Button
            variant="primary"
            className="!min-h-8 px-3 py-1.5 text-xs"
            onClick={() => toast.success("Platform settings saved.")}
          >
            <Save className="h-4 w-4" />
            Save policy
          </Button>
        }
      />

      <Card className="divide-y divide-border p-0">
        {[
          {
            id: "adm-set-reg",
            title: "Open self-registration",
            desc: "Allow new learners to register via email or OAuth.",
            checked: allowRegistration,
            onChange: setAllowRegistration,
          },
          {
            id: "adm-set-ver",
            title: "Require email verification",
            desc: "Block password sign-in until the email token is confirmed.",
            checked: requireEmailVerify,
            onChange: setRequireEmailVerify,
          },
          {
            id: "adm-set-google",
            title: "Google OAuth login",
            desc: "Enable Sign in with Google on /login and /register.",
            checked: enableGoogleOAuth,
            onChange: setEnableGoogleOAuth,
          },
          {
            id: "adm-set-github",
            title: "GitHub OAuth login",
            desc: "Enable Sign in with GitHub on /login and /register.",
            checked: enableGitHubOAuth,
            onChange: setEnableGitHubOAuth,
          },
          {
            id: "adm-set-sandbox",
            title: "Strict container isolation",
            desc: "Enforce non-root user, memory limits, and network-disabled execution.",
            checked: sandboxStrictMode,
            onChange: setSandboxStrictMode,
          },
        ].map((item) => (
          <div key={item.id} className="flex items-center justify-between gap-4 p-5">
            <div>
              <label htmlFor={item.id} className="text-sm font-semibold">
                {item.title}
              </label>
              <p className="mt-0.5 text-xs text-muted-foreground">{item.desc}</p>
            </div>
            <Switch
              id={item.id}
              checked={item.checked}
              onCheckedChange={item.onChange}
              ariaLabel={item.title}
            />
          </div>
        ))}
      </Card>
    </div>
  );
}
