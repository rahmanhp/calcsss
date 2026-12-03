"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { usePressableProps } from "@/app/_hooks/usePressableState";
import styles from "./ButtonIcon.module.css";

type ButtonIconSize = "large" | "small";
type ButtonIconVariant = "ghost" | "outline";

interface ButtonIconProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  icon: ReactNode;
  label: string;
  size?: ButtonIconSize;
  variant?: ButtonIconVariant;
  /** Brand-colored icon, e.g. a pinned entry. */
  active?: boolean;
}

export const ButtonIcon = forwardRef<HTMLButtonElement, ButtonIconProps>(function ButtonIcon(
  {
    icon,
    label,
    size = "large",
    variant = "ghost",
    active = false,
    disabled = false,
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
    ...props
  },
  ref
) {
  const { pressableProps } = usePressableProps<HTMLButtonElement>({
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
  });

  return (
    <button
      ref={ref}
      type="button"
      className={`${styles.buttonIcon} pressable`}
      aria-label={label}
      data-size={size}
      data-variant={variant}
      data-active={active}
      data-hit-area
      disabled={disabled}
      {...pressableProps}
      {...props}
    >
      {icon}
    </button>
  );
});
