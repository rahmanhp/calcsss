import type { ReactNode } from "react";
import styles from "./DropdownCategory.module.css";

interface DropdownCategoryProps {
  children: ReactNode;
}

export function DropdownCategory({ children }: DropdownCategoryProps) {
  return <span className={styles.dropdownCategory}>{children}</span>;
}
