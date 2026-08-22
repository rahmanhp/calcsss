import type { ReactNode } from "react";
import styles from "./DropdownGroup.module.css";

interface DropdownGroupProps {
  children: ReactNode;
}

export function DropdownGroup({ children }: DropdownGroupProps) {
  return <div className={styles.dropdownGroup}>{children}</div>;
}
