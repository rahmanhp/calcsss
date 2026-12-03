"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CancelIcon, CancelSolidIcon, ListIcon, ListSolidIcon } from "lite-icons-react";
import { SUPPORT_URL } from "@/app/_utils/site";
import styles from "./NavMenu.module.css";
import { StateIcon } from "@/app/_components/icon";

interface NavMenuProps {
  onOpenChangelog: () => void;
}

/** Hamburger menu for ≤768px: Changelog and Support. */
export function NavMenu({ onOpenChangelog }: NavMenuProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const close = (returnFocus = true) => {
    setIsOpen(false);
    if (returnFocus) buttonRef.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      setIsOpen(false);
      buttonRef.current?.focus({ preventScroll: true });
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
    <div ref={containerRef} className={styles.navMenu}>
      <button
        ref={buttonRef}
        type="button"
        className={`${styles.toggle} pressable`}
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls={menuId}
        onClick={() => setIsOpen((open) => !open)}
      >
        {isOpen ? <StateIcon stroke={CancelIcon} solid={CancelSolidIcon} /> : <StateIcon stroke={ListIcon} solid={ListSolidIcon} />}
      </button>
      {isOpen && <div className={styles.backdrop} aria-hidden="true" onClick={() => close(false)} />}
      <nav id={menuId} className={styles.menu} data-open={isOpen} aria-label="Site" hidden={!isOpen}>
        <button
          type="button"
          className={styles.item}
          aria-haspopup="dialog"
          onClick={() => {
            close(false);
            onOpenChangelog();
          }}
        >
          Changelog
        </button>
        <a className={styles.item} href={SUPPORT_URL} target="_blank" rel="noopener noreferrer" onClick={() => close(false)}>
          Support
        </a>
      </nav>
    </div>
  );
}
