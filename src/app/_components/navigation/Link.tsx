import NextLink from "next/link";
import type { ComponentProps } from "react";
import styles from "./Link.module.css";

type LinkTheme = "dark" | "light";

interface LinkProps extends ComponentProps<typeof NextLink> {
  theme?: LinkTheme;
}

export function Link({ theme = "dark", children, target, rel, ...props }: LinkProps) {
  const isNewTab = target === "_blank";

  return (
    <NextLink
      className={styles.link}
      data-theme={theme}
      target={target}
      rel={isNewTab ? rel ?? "noopener noreferrer" : rel}
      {...props}
    >
      {children}
    </NextLink>
  );
}
