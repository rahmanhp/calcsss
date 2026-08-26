"use client";

import NextLink from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import { usePressableProps } from "@/app/_hooks/usePressableState";
import styles from "./Button.module.css";

type ButtonTheme = "light" | "dark";
type ButtonVariant = "brand" | "neutral";
type ButtonSize = "large" | "medium" | "small";

interface ButtonProps extends ComponentProps<typeof NextLink> {
  theme?: ButtonTheme;
  inverse?: boolean;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  fullWidth?: boolean;
}

export function Button({
  theme = "dark",
  variant = "brand",
  size = "large",
  disabled = false,
  fullWidth = false,
  inverse = false,
  children,
  target,
  rel,
  onClick,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: ButtonProps) {
  const isNewTab = target === "_blank";
  const { pressableProps } = usePressableProps<HTMLAnchorElement>({
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
  });

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <NextLink
      className={`${styles.button} pressable`}
      aria-disabled={disabled}
      data-theme={theme}
      data-inverse={inverse}
      data-variant={variant}
      data-size={size}
      data-full-width={fullWidth}
      tabIndex={disabled ? -1 : undefined}
      target={target}
      rel={isNewTab ? rel ?? "noopener noreferrer" : rel}
      onClick={handleClick}
      {...pressableProps}
      {...props}
    >
      {children}
    </NextLink>
  );
}
