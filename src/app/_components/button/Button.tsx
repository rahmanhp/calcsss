"use client";

import NextLink from "next/link";
import type { ComponentProps, MouseEvent } from "react";
import styles from "./Button.module.css";

type ButtonTheme = "dark" | "light";
type ButtonVariant = "brand" | "neutral";

interface ButtonProps extends ComponentProps<typeof NextLink> {
  theme?: ButtonTheme;
  variant?: ButtonVariant;
  disabled?: boolean;
}

export function Button({
  theme = "dark",
  variant = "brand",
  disabled = false,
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
