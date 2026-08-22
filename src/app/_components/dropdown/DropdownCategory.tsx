import type { ReactNode } from "react";
import styles from "./DropdownCategory.module.css";

interface DropdownCategoryProps {
  inverse?: boolean;
  children: ReactNode;
}

export function DropdownCategory({ inverse = false, children }: DropdownCategoryProps) {
  return (
    <span className={styles.dropdownCategory} data-inverse={inverse}>
      {children}
    </span>
  );
}
