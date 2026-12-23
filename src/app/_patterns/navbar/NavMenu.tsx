"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { CancelStrokeIcon, CancelSolidIcon, ListStrokeIcon, ListSolidIcon } from "@liteds/icons-react";
import { FEEDBACK_URL, SUPPORT_URL } from "@/app/_utils/site";
import styles from "./NavMenu.module.css";
import { useLanguageLinks } from "./LanguageMenu";
import { StateIcon } from "@/app/_components/icon";
import { useI18n } from "@/app/_i18n";

interface NavMenuProps {
  onOpenChangelog: () => void;
}

/** Where the hamburger menu shows; keep in sync with NavMenu.module.css and the navbar links. */
const MENU_QUERY = "(max-width: 768px)";

/**
 * Hamburger menu for ≤768px: Changelog, Feedback and Support in a panel that covers the page
 * under the navbar. The page behind can't scroll while it is open.
 */
export function NavMenu({ onOpenChangelog }: NavMenuProps) {
  const { m } = useI18n();
  const languageLinks = useLanguageLinks();
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLElement>(null);

  // Lock the page (body is the scroller) and start the panel right under the navbar, wherever
  // the page was scrolled to.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const header = containerRef.current?.closest("header");
    if (menuRef.current) menuRef.current.style.top = `${Math.max(0, header?.getBoundingClientRect().bottom ?? 0)}px`;
    const { documentElement, body } = document;
    const previous = [documentElement.style.overflow, body.style.overflow];
    documentElement.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      documentElement.style.overflow = previous[0];
      body.style.overflow = previous[1];
    };
  }, [isOpen]);

  const close = (returnFocus = true) => {
    setIsOpen(false);
    if (returnFocus) buttonRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      // The menu covers the calculator: keep typing from reaching it unseen. Default actions
      // (Tab, Enter on a link) still happen.
      if (event.key !== "Escape") {
        event.stopPropagation();
        return;
      }
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      buttonRef.current?.focus({ preventScroll: true });
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setIsOpen(false);
    };
    // The menu only exists up to 768px: past that CSS hides it, so close it too, or the page
    // would stay locked with nothing on screen to unlock it.
    const menuQuery = window.matchMedia(MENU_QUERY);
    const handleViewportChange = () => {
      if (!menuQuery.matches) setIsOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    window.addEventListener("pointerdown", handlePointerDown);
    menuQuery.addEventListener("change", handleViewportChange);
    return () => {
      window.removeEventListener("keydown", handleKeyDown, { capture: true });
      window.removeEventListener("pointerdown", handlePointerDown);
      menuQuery.removeEventListener("change", handleViewportChange);
    };
  }, [isOpen]);

  return (
    <div ref={containerRef} className={styles.navMenu}>
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.toggle} pressable`}
        aria-label={isOpen ? m.nav.closeMenu : m.nav.openMenu}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <StateIcon stroke={CancelStrokeIcon} solid={CancelSolidIcon} /> : <StateIcon stroke={ListStrokeIcon} solid={ListSolidIcon} />}
      </button>
      <nav
        id={menuId}
        className={styles.menu}
        data-open={isOpen}
        aria-label={m.nav.site}
        ref={menuRef}
        hidden={!isOpen}
      >
        <button
          type="button"
          className={styles.item}
          aria-haspopup="dialog"
          onClick={() => {
            close(false);
            onOpenChangelog();
          }}
        >
          {m.nav.changelog}
        </button>
        <a className={styles.item} href={FEEDBACK_URL} target="_blank" rel="noopener noreferrer" onClick={() => close(false)}>
          {m.nav.feedback}
        </a>
        <a className={styles.item} href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" onClick={() => close(false)}>
          {m.nav.support}
        </a>
        <section className={styles.languages} aria-labelledby={`${menuId}-languages`}>
          <h2 id={`${menuId}-languages`} className={styles.languagesTitle}>{m.nav.language}</h2>
          <ul className={styles.languageList}>
            {languageLinks.map((link) => (
              <li key={link.code}>
                <a
                  className={styles.language}
                  href={link.href}
                  hrefLang={link.code}
                  lang={link.code}
                  aria-current={link.isCurrent ? "true" : undefined}
                  onClick={() => close(false)}
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
        </section>
      </nav>
    </div>
  );
}
