import Image from "next/image";
import styles from "./LogoWordmark.module.css";

type LogoTheme = "light" | "dark";

interface LogoWordmarkProps {
  theme?: LogoTheme;
}

const LOGO_WORDMARK_SRC: Record<LogoTheme, string> = {
  light: "/logo/logo-wordmark-neutral.svg",
  dark: "/logo/logo-wordmark-neutral-inverse.svg",
};

export function LogoWordmark({ theme = "dark" }: LogoWordmarkProps) {
  return (
    <Image
      src={LOGO_WORDMARK_SRC[theme]}
      alt="Calcsss"
      width={81}
      height={16}
      className={styles.logoWordmark}
      data-theme={theme}
      priority
    />
  );
}
