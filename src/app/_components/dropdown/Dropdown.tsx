"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import { CaretDown, CaretUp } from "@phosphor-icons/react";
import { usePressableProps } from "@/app/_hooks/usePressableState";
import styles from "./Dropdown.module.css";

interface DropdownProps {
  label: string;
  inverse?: boolean;
  children: ReactNode;
}

const CLOSE_ANIMATION_DURATION = 150;

export function Dropdown({ label, inverse = false, children }: DropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isClosing, setIsClosing] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { pressableProps: triggerPressableProps } = usePressableProps<HTMLButtonElement>();

  const closeDropdown = () => {
    setIsOpen(false);
    setIsClosing(true);
    triggerRef.current?.focus();
  };

  useEffect(() => {
    if (!isClosing) return;
    const timeout = setTimeout(() => setIsClosing(false), CLOSE_ANIMATION_DURATION);
    return () => clearTimeout(timeout);
  }, [isClosing]);

  useEffect(() => {
    if (!isOpen) return;

    const handlePointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) {
        closeDropdown();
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

  const handleTriggerClick = () => {
    if (isOpen) {
      closeDropdown();
    } else {
      setIsClosing(false);
      setIsOpen(true);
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
        onClick={handleTriggerClick}
        {...triggerPressableProps}
      >
        <span className={styles.label}>{label}</span>
        {isOpen ? <CaretUp size={16} weight="regular" /> : <CaretDown size={16} weight="regular" />}
      </button>
      {(isOpen || isClosing) && (
        <div className={styles.panel} data-closing={isClosing} role="menu" onClick={handlePanelClick}>
          {children}
        </div>
      )}
    </div>
  );
}
