"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./ButtonIcon.module.css";

type ButtonIconTheme = "light" | "dark";
type ButtonIconSize = "large" | "medium" | "small";

interface ButtonIconProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: ReactNode;
  label: string;
  theme?: ButtonIconTheme;
  size?: ButtonIconSize;
  disabled?: boolean;
}

export function ButtonIcon({
  icon,
  label,
  theme = "dark",
  size = "large",
  disabled = false,
  ...props
}: ButtonIconProps) {
  return (
    <button
      type="button"
      className={styles.buttonIcon}
      data-theme={theme}
      data-size={size}
      aria-label={label}
      disabled={disabled}
      {...props}
    >
      {icon}
    </button>
  );
}
