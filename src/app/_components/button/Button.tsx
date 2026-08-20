"use client";

import NextLink from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import styles from "./Button.module.css";

type ButtonTheme = "light" | "dark";
type ButtonVariant = "brand" | "neutral";
type ButtonSize = "large" | "medium" | "small";

interface ButtonProps extends ComponentProps<typeof NextLink> {
  theme?: ButtonTheme;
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
  children,
  target,
  rel,
  onClick,
  ...props
}: ButtonProps) {
  const isNewTab = target === "_blank";

  const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (disabled) {
      event.preventDefault();
      return;
    }
    onClick?.(event);
  };

  return (
    <NextLink
      className={styles.button}
      data-theme={theme}
      data-variant={variant}
      data-size={size}
      data-full-width={fullWidth}
      aria-disabled={disabled}
      tabIndex={disabled ? -1 : undefined}
      target={target}
      rel={isNewTab ? rel ?? "noopener noreferrer" : rel}
      onClick={handleClick}
      {...props}
    >
      {children}
    </NextLink>
  );
}
