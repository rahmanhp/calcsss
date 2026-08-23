"use client";

import type { ReactNode } from "react";
import styles from "./DropdownItem.module.css";

interface DropdownItemProps {
  inverse?: boolean;
  icon: ReactNode;
  selected?: boolean;
  onClick?: () => void;
  children: ReactNode;
}

export function DropdownItem({ icon, selected = false, inverse = false, onClick, children }: DropdownItemProps) {
  return (
    <button
      type="button"
      data-dropdown-item
      data-inverse={inverse}
      data-selected={selected}
      className={`${styles.dropdownItem} pressable`}
      role="menuitemradio"
      aria-checked={selected}
      onClick={onClick}
    >
      <span className={styles.icon}>{icon}</span>
      <span className={styles.label}>{children}</span>
    </button>
  );
}
