"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
import styles from "./Dropdown.module.css";

interface DropdownProps {
  label: string;
  inverse?: boolean;
  children: ReactNode;
}

export function Dropdown({ label, inverse = false, children }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const closeDropdown = () => {
    setIsOpen(false);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") closeDropdown();
    };

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handlePanelClick = (event: MouseEvent<HTMLDivElement>) => {
    if ((event.target as HTMLElement).closest("[data-dropdown-item]")) {
      closeDropdown();
    }
  };

  return (
    <div ref={rootRef} className={styles.dropdown} data-inverse={inverse}>
      <button
        ref={triggerRef}
        type="button"
        className={`${styles.trigger} pressable`}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
      >
        <span className={styles.label}>{label}</span>
        {isOpen ? <CaretUp size={16} weight="regular" /> : <CaretDown size={16} weight="regular" />}
      </button>
      {isOpen && (
        <div className={styles.panel} role="menu" onClick={handlePanelClick}>
          {children}
        </div>
      )}
    </div>
  );
}
