"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import styles from "./ButtonIcon.module.css";

type ButtonIconTheme = "light" | "dark";
type ButtonIconSize = "large" | "medium" | "small";

interface ButtonIconProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: ReactNode;
  label: string;
  theme?: ButtonIconTheme;
  inverse?: boolean;
  size?: ButtonIconSize;
  disabled?: boolean;
}

export function ButtonIcon({
  icon,
  label,
  theme = "dark",
  inverse = false,
  size = "large",
  disabled = false,
  ...props
}: ButtonIconProps) {
  return (
    <button
      type="button"
      className={`${styles.buttonIcon} pressable`}
      aria-label={label}
      data-theme={theme}
      data-inverse={inverse}
      data-size={size}
      disabled={disabled}
      {...props}
    >
      {icon}
    </button>
  );
}
