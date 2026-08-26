"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { usePressableProps } from "@/app/_hooks/usePressableState";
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
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: ButtonIconProps) {
  const { pressableProps } = usePressableProps<HTMLButtonElement>({
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
  });

  return (
    <button
      type="button"
      className={`${styles.buttonIcon} pressable`}
      aria-label={label}
      data-theme={theme}
      data-inverse={inverse}
      data-size={size}
      disabled={disabled}
      {...pressableProps}
      {...props}
    >
      {icon}
    </button>
  );
}
