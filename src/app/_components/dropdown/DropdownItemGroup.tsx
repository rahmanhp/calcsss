import type { ReactNode } from "react";
import styles from "./DropdownItemGroup.module.css";

interface DropdownItemGroupProps {
  children: ReactNode;
}

export function DropdownItemGroup({ children }: DropdownItemGroupProps) {
  return (
    <div className={styles.itemGroup} role="group">
      {children}
    </div>
  );
}
