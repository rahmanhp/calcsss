"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { Moon, Sun, Monitor } from "@phosphor-icons/react";
import { ButtonIcon } from "@/app/_components/button";
import { LogoWordmark } from "@/app/_components/logo";
import { TooltipTrigger } from "@/app/_components/tooltip";
import { SiteLinks } from "@/app/_patterns/site-links";
import styles from "./Navbar.module.css";

type NavbarTheme = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";

interface NavbarProps {
  onOpenChangelog: () => void;
  onThemeChange?: (theme: NavbarTheme) => void;
}

const THEME_STORAGE_KEY = "calcsss-theme";

const THEME_SEQUENCE: NavbarTheme[] = ["system", "light", "dark"];

const THEME_LABEL: Record<NavbarTheme, string> = {
  system: "Switch to light theme",
  light: "Switch to dark theme",
  dark: "Switch to system theme",
};

export default function Navbar({ onOpenChangelog, onThemeChange }: NavbarProps) {
  const [theme, setTheme] = useState<NavbarTheme>("system");
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("dark");

  useLayoutEffect(() => {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY) as NavbarTheme | null;
    if (storedTheme && THEME_SEQUENCE.includes(storedTheme)) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- The stored theme is read after mount because the navbar is server-rendered (localStorage is client-only).
      setTheme(storedTheme);
    }

    const mediaQuery = window.matchMedia("(prefers-color-scheme: light)");
    setSystemTheme(mediaQuery.matches ? "light" : "dark");

    const handleChange = (event: MediaQueryListEvent) => {
      setSystemTheme(event.matches ? "light" : "dark");
    };

    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  const resolvedTheme: ResolvedTheme = theme === "system" ? systemTheme : theme;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme-switching", "true");
    root.classList.remove("light", "dark");
    root.classList.add(resolvedTheme);
    root.setAttribute("data-theme-mode", theme);

    const rafId = requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        root.removeAttribute("data-theme-switching");
      });
    });
    return () => cancelAnimationFrame(rafId);
  }, [theme, resolvedTheme]);

  const handleThemeToggle = () => {
    const nextIndex = (THEME_SEQUENCE.indexOf(theme) + 1) % THEME_SEQUENCE.length;
    const nextTheme = THEME_SEQUENCE[nextIndex];
    setTheme(nextTheme);
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    onThemeChange?.(nextTheme);
  };

  return (
    <header className={styles.navbar} data-theme={resolvedTheme}>
      <LogoWordmark theme={resolvedTheme} />
      <div className={styles.actions}>
        <SiteLinks className={styles.links} label="Main" onOpenChangelog={onOpenChangelog} />
        <TooltipTrigger label="Change theme" position="bottom">
          <ButtonIcon
            icon={
              <span className={styles.themeIconStack}>
                <Monitor weight="regular" className={styles.themeIcon} data-icon="system" />
                <Sun weight="regular" className={styles.themeIcon} data-icon="light" />
                <Moon weight="regular" className={styles.themeIcon} data-icon="dark" />
              </span>
            }
            label={THEME_LABEL[theme]}
            theme={resolvedTheme}
            size="small"
            onClick={handleThemeToggle}
          />
        </TooltipTrigger>
      </div>
    </header>
  );
}
