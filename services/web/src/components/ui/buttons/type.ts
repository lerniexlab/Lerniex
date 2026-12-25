import type Link from "next/link";
import type { ButtonHTMLAttributes, ComponentPropsWithoutRef } from "react";

export type ButtonVariant = "primary" | "secondary" | "framed";

export type LinkButtonVariant = ButtonVariant;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  className?: string;
}

export type LinkButtonProps = ComponentPropsWithoutRef<typeof Link> & {
    variant?: ButtonVariant;
};
