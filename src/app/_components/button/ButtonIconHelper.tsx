import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./ButtonIconHelper.module.css";

type ButtonIconHelperTheme = "dark" | "light";

interface ButtonIconHelperProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: ReactNode;
  label: string;
  theme?: ButtonIconHelperTheme;
  disabled?: boolean;
}

export function ButtonIconHelper({
  icon,
  label,
  theme = "dark",
  disabled = false,
  ...props
}: ButtonIconHelperProps) {
  return (
    <button
      type="button"
      className={styles.buttonIconHelper}
      data-theme={theme}
      aria-label={label}
      disabled={disabled}
      {...props}
    >
      {icon}
    </button>
  );
}
