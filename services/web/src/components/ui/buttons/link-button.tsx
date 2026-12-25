import Link from "next/link";
import { buttonClasses } from "./button-styles";
import type { LinkButtonProps } from "./type";

/**
 * Navigation button extending Next.js `<Link>` with `primary` (default), `secondary`, and `framed` variants.
 */
export function LinkButton({
  variant = "primary",
  className = "",
  ...props
}: LinkButtonProps) {
  const classes = className
    ? `${buttonClasses(variant)} ${className}`
    : buttonClasses(variant);

  return <Link className={classes} {...props} />;
}

export default LinkButton;
