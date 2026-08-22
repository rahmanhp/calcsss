import type { ReactNode } from "react";
import styles from "./DropdownGroup.module.css";

interface DropdownGroupProps {
  inverse?: boolean;
  children: ReactNode;
}

export function DropdownGroup({ inverse = false, children }: DropdownGroupProps) {
  return (
    <div className={styles.dropdownGroup} data-inverse={inverse}>
      {children}
    </div>
  );
}
