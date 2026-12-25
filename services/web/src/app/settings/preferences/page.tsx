"use client";

import { useTheme, type Theme } from "@/components/theme-provider";
import { Button } from "@/components/ui/buttons/button";
import { Switch } from "@/components/ui/buttons/toggle-button";
import { Card, PageHeader } from "@/components/ui/surface";
import { Monitor, Moon, Sun } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

export default function PreferencesSettingsPage() {
  const { theme, setTheme } = useTheme();
  const [autoSaveEditor, setAutoSaveEditor] = useState(true);
  const [emailDigest, setEmailDigest] = useState(true);
  const [sandboxTelemetry, setSandboxTelemetry] = useState(false);

  const chooseTheme = (next: Theme) => {
    setTheme(next);
    toast.success(`Theme switched to ${next}.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Settings · Preferences"
        title="Workspace preferences"
        description="Customize your visual theme, editor behavior, and notification defaults."
      />

      <Card className="space-y-4">
        <div>
          <h2 className="text-base font-semibold">Appearance Theme</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose between Light, Dark, or your OS system preference.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          {[
            { value: "light" as Theme, label: "Light", icon: Sun },
            { value: "dark" as Theme, label: "Dark", icon: Moon },
            { value: "system" as Theme, label: "System", icon: Monitor },
          ].map(({ value, label, icon: Icon }) => (
            <Button
              key={value}
              variant={theme === value ? "primary" : "framed"}
              onClick={() => chooseTheme(value)}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Button>
          ))}
        </div>
      </Card>

      <Card className="divide-y divide-border p-0">
        {[
          {
            id: "pref-autosave",
            title: "Auto-save code drafts",
            desc: "Keep scratchpad and problem drafts cached locally while editing.",
            checked: autoSaveEditor,
            onChange: (val: boolean) => {
              setAutoSaveEditor(val);
              toast.success(`Auto-save ${val ? "enabled" : "disabled"}.`);
            },
          },
          {
            id: "pref-digest",
            title: "Weekly progress digest",
            desc: "Receive summaries of completed lessons and assessment scores.",
            checked: emailDigest,
            onChange: (val: boolean) => {
              setEmailDigest(val);
              toast.success(`Weekly digest ${val ? "enabled" : "disabled"}.`);
            },
          },
          {
            id: "pref-telemetry",
            title: "Verbose sandbox metrics",
            desc: "Display container timing and exit metadata below console output.",
            checked: sandboxTelemetry,
            onChange: (val: boolean) => {
              setSandboxTelemetry(val);
              toast.success(`Sandbox metrics ${val ? "shown" : "hidden"}.`);
            },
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
