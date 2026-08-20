import type { ButtonHTMLAttributes } from "react";
import styles from "./ButtonCalculatorStandard.module.css";

type ButtonCalculatorTheme = "dark" | "light";
type ButtonCalculatorVariant = "brand" | "neutral-primary" | "neutral-secondary";

interface ButtonCalculatorStandardProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  theme?: ButtonCalculatorTheme;
  variant?: ButtonCalculatorVariant;
}

export function ButtonCalculatorStandard({
  theme = "dark",
  variant = "neutral-primary",
  children,
  ...props
}: ButtonCalculatorStandardProps) {
  return (
    <button
      type="button"
      className={styles.buttonCalculatorStandard}
      data-theme={theme}
      data-variant={variant}
      {...props}
    >
      {children}
    </button>
  );
}
