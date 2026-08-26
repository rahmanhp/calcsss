import NextLink from "next/link";
import type { ComponentProps } from "react";
import { usePressableProps } from "@/app/_hooks/usePressableState";
import styles from "./Link.module.css";

type LinkTheme = "light" | "dark";

interface LinkProps extends ComponentProps<typeof NextLink> {
  theme?: LinkTheme;
}

export function Link({
  theme = "dark",
  children,
  target,
  rel,
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...props
}: LinkProps) {
  const isNewTab = target === "_blank";
  const { pressableProps } = usePressableProps<HTMLAnchorElement>({
    onPointerDown,
    onPointerUp,
    onPointerLeave,
    onPointerCancel,
  });

  return (
    <NextLink
      className={`${styles.link} pressable`}
      data-theme={theme}
      target={target}
      rel={isNewTab ? rel ?? "noopener noreferrer" : rel}
      {...pressableProps}
      {...props}
    >
      {children}
    </NextLink>
  );
}
