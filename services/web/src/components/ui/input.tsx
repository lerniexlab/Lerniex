"use client";

import { Dropdown, type DropdownOption } from "@/components/ui/dropdown";
import {
  Children,
  Fragment,
  forwardRef,
  isValidElement,
  type ChangeEvent,
  type InputHTMLAttributes,
  type OptionHTMLAttributes,
  type ReactElement,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  { className = "", type = "text", ...props },
  ref,
) {
  return (
    <input
      ref={ref}
      type={type}
      className={`min-h-10 w-full rounded-lg border border-border bg-surface px-3 py-2 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 ${className}`.trim()}
      {...props}
    />
  );
});

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {}

export function Textarea({ className = "", ...props }: TextareaProps) {
  return (
    <textarea
      className={`min-h-24 w-full rounded-lg border border-border bg-surface px-3 py-2.5 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-2 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50 ${className}`.trim()}
      {...props}
    />
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {}

function extractOptionText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractOptionText).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) {
    return extractOptionText(node.props.children);
  }
  return "";
}

function parseOptionChildren(children: ReactNode): DropdownOption[] {
  const result: DropdownOption[] = [];

  const visit = (node: ReactNode) => {
    for (const child of Children.toArray(node)) {
      if (!isValidElement(child)) continue;
      if (child.type === Fragment) {
        visit((child as ReactElement<{ children?: ReactNode }>).props.children);
        continue;
      }
      if (child.type === "option") {
        const props = child.props as OptionHTMLAttributes<HTMLOptionElement>;
        const label = extractOptionText(props.children).trim();
        const value = props.value !== undefined ? String(props.value) : label;
        result.push({
          value,
          label: label || value,
          disabled: Boolean(props.disabled),
        });
      }
    }
  };

  visit(children);
  return result;
}

export function Select({
  className = "",
  children,
  value,
  defaultValue,
  onChange,
  id,
  name,
  disabled,
  required,
  "aria-label": ariaLabel,
}: SelectProps) {
  const options = parseOptionChildren(children);

  return (
    <Dropdown
      id={id}
      name={name}
      value={value !== undefined ? String(value) : undefined}
      defaultValue={defaultValue !== undefined ? String(defaultValue) : undefined}
      options={options}
      disabled={disabled}
      required={required}
      aria-label={ariaLabel}
      className={className}
      onValueChange={(nextValue) => {
        onChange?.({
          target: { value: nextValue },
          currentTarget: { value: nextValue },
        } as ChangeEvent<HTMLSelectElement>);
      }}
    />
  );
}
