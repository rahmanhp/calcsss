"use client";

import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Moon, Sun, Monitor } from "@phosphor-icons/react";
import { LogoWordmark } from "@/app/_components/logo";
import { ButtonIcon } from "@/app/_components/button";
import styles from "./Navbar.module.css";

type NavbarTheme = "light" | "dark" | "system";
type ResolvedTheme = "light" | "dark";

interface NavbarProps {
  onThemeChange?: (theme: NavbarTheme) => void;
}

const THEME_STORAGE_KEY = "calcsss-theme";

const THEME_SEQUENCE: NavbarTheme[] = ["system", "light", "dark"];

const THEME_ICON: Record<NavbarTheme, ReactNode> = {
  system: <Monitor weight="regular" />,
  light: <Sun weight="regular" />,
  dark: <Moon weight="regular" />,
};

const THEME_LABEL: Record<NavbarTheme, string> = {
  system: "Switch to light theme",
  light: "Switch to dark theme",
  dark: "Switch to system theme",
};

export default function Navbar({ onThemeChange }: NavbarProps) {
  const [theme, setTheme] = useState<NavbarTheme>("system");
  const [systemTheme, setSystemTheme] = useState<ResolvedTheme>("dark");

  useEffect(() => {
    const storedTheme = localStorage.getItem(THEME_STORAGE_KEY) as NavbarTheme | null;
    if (storedTheme && THEME_SEQUENCE.includes(storedTheme)) {
      setTheme(storedTheme);
    }
  }, []);

  useEffect(() => {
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
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(resolvedTheme);
  }, [resolvedTheme]);

  const handleThemeToggle = () => {
    const nextIndex = (THEME_SEQUENCE.indexOf(theme) + 1) % THEME_SEQUENCE.length;
    const nextTheme = THEME_SEQUENCE[nextIndex];
    setTheme(nextTheme);
    localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    onThemeChange?.(nextTheme);
  };

  return (
    <nav className={styles.navbar} data-theme={resolvedTheme}>
      <LogoWordmark theme={resolvedTheme} />
      <ButtonIcon
        icon={THEME_ICON[theme]}
        label={THEME_LABEL[theme]}
        theme={resolvedTheme}
        onClick={handleThemeToggle}
      />
    </nav>
  );
}
