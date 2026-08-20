"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./ButtonIcon.module.css";

type ButtonIconTheme = "dark" | "light";

interface ButtonIconProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: ReactNode;
  label: string;
  theme?: ButtonIconTheme;
  disabled?: boolean;
}

export function ButtonIcon({
  icon,
  label,
  theme = "dark",
  disabled = false,
  ...props
}: ButtonIconProps) {
  return (
    <button
      type="button"
      className={styles.buttonIcon}
      data-theme={theme}
      aria-label={label}
      disabled={disabled}
      {...props}
    >
      {icon}
    </button>
  );
}
