"use client";

import { useState } from "react";

interface SwitchProps {
  checked?: boolean;
  defaultChecked?: boolean;
  disabled?: boolean;
  id?: string;
  ariaLabel?: string;
  onCheckedChange?: (checked: boolean) => void;
}

export const Switch = ({
  checked: controlledChecked,
  defaultChecked = false,
  disabled = false,
  id,
  ariaLabel,
  onCheckedChange,
}: SwitchProps) => {
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const isControlled = controlledChecked !== undefined;
  const checked = isControlled ? controlledChecked : internalChecked;

  const toggle = () => {
    if (disabled) return;
    const next = !checked;
    if (!isControlled) {
      setInternalChecked(next);
    }
    onCheckedChange?.(next);
  };

  return (
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={toggle}
      className={`flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border border-border shadow-inner transition-colors duration-200 hover:border-primary/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-primary" : "bg-muted"
      }`}
    >
      <span
        className={`size-5 rounded-full bg-white shadow-sm transition-transform duration-250 ease-[cubic-bezier(0.22,1,0.36,1)] ${
          checked ? "translate-x-6" : "translate-x-1"
        }`}
      />
    </button>
  );
};
