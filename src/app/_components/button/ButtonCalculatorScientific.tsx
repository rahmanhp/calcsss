import type { ButtonHTMLAttributes } from "react";
import styles from "./ButtonCalculatorScientific.module.css";

type ButtonCalculatorTheme = "light" | "dark";
type ButtonCalculatorVariant = "brand" | "neutral-primary" | "neutral-secondary";

interface ButtonCalculatorScientificProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  theme?: ButtonCalculatorTheme;
  variant?: ButtonCalculatorVariant;
}

export function ButtonCalculatorScientific({
  theme = "dark",
  variant = "neutral-primary",
  children,
  ...props
}: ButtonCalculatorScientificProps) {
  return (
    <button
      type="button"
      className={styles.buttonCalculatorScientific}
      data-theme={theme}
      data-variant={variant}
      {...props}
    >
      {children}
    </button>
  );
}
