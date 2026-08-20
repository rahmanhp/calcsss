import Image from "next/image";
import styles from "./LogoApp.module.css";

type LogoTheme = "dark" | "light";

interface LogoAppProps {
  theme?: LogoTheme;
}

const LOGO_APP_SRC: Record<LogoTheme, string> = {
  light: "/logo/logo-app-neutral.svg",
  dark: "/logo/logo-app-neutral-inverse.svg",
};

export function LogoApp({ theme = "dark" }: LogoAppProps) {
  return (
    <Image
      src={LOGO_APP_SRC[theme]}
      alt="Calcsss"
      width={48}
      height={48}
      className={styles.logoApp}
      data-theme={theme}
      priority
    />
  );
}
