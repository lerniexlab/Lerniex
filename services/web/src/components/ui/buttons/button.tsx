import { buttonClasses } from "./button-styles";
import type { ButtonProps } from "./type";

/**
 * Standard button extending native `<button>` with `primary` (default), `secondary`, and `framed` variants.
 */
export function Button({ variant = "primary", className = "", ...props }: ButtonProps) {
  const classes = className ? `${buttonClasses(variant)} ${className}` : buttonClasses(variant);

  return <button className={classes} {...props} />;
}

export default Button;
