"use client";

import { useEffect, useId, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { CheckStrokeIcon, GlobeStrokeIcon, GlobeSolidIcon } from "@liteds/icons-react";
import { StateIcon } from "@/app/_components/icon";
import { LOCALE_DEFINITIONS, LOCALES, localizePath, stripLocale, useI18n } from "@/app/_i18n";
import styles from "./LanguageMenu.module.css";

/** The same page in another language: `/id/unit-converter` → `/ja/unit-converter`. */
export function useLanguageLinks() {
  const pathname = usePathname();
  const { locale } = useI18n();
  const path = stripLocale(pathname ?? "/");
  return LOCALES.map((code) => ({
    ...LOCALE_DEFINITIONS[code],
    href: localizePath(path, code),
    isCurrent: code === locale,
  }));
}

/**
 * Navbar language picker (above 768px; the hamburger menu lists the languages below that).
 * Each language is a plain link with `hreflang`, so it works without JavaScript and search
 * engines can follow it; picking one loads that language's page.
 */
export function LanguageMenu() {
  const { m, locale, format } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const listId = useId();
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const links = useLanguageLinks();
  const current = LOCALE_DEFINITIONS[locale];

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      buttonRef.current?.focus();
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("pointerdown", handlePointerDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("pointerdown", handlePointerDown);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={styles.languageMenu}>
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.toggle} pressable`}
        aria-expanded={isOpen}
        aria-controls={listId}
        // Starts with the visible code so speech input ("click EN") matches the name (WCAG 2.5.3).
        aria-label={`${locale.toUpperCase()}, ${format(m.nav.chooseLanguage, { name: current.name })}`}
        onClick={() => setIsOpen((open) => !open)}
      >
        <StateIcon stroke={GlobeStrokeIcon} solid={GlobeSolidIcon} />
        <span className={styles.code} aria-hidden="true">{locale.toUpperCase()}</span>
      </button>
      <ul id={listId} className={styles.list} hidden={!isOpen} aria-label={m.nav.language}>
        {links.map((link) => (
          <li key={link.code}>
            <a
              className={styles.option}
              href={link.href}
              hrefLang={link.code}
              lang={link.code}
              aria-current={link.isCurrent ? "true" : undefined}
              onClick={() => setIsOpen(false)}
            >
              <span>{link.name}</span>
              {link.isCurrent && <CheckStrokeIcon className={styles.check} aria-hidden="true" />}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
