"use client";

import { X } from "@phosphor-icons/react";
import styles from "./Snackbar.module.css";

type SnackbarTheme = "dark" | "light";

interface SnackbarProps {
  message: string;
  theme?: SnackbarTheme;
  hasIconClose?: boolean;
  onClose?: () => void;
}

export function Snackbar({
  message,
  theme = "dark",
  hasIconClose = true,
  onClose,
}: SnackbarProps) {
  return (
    <div className={styles.snackbar} data-theme={theme} role="status">
      <span className={styles.label}>{message}</span>
      {hasIconClose && (
        <button
          type="button"
          className={styles.closeButton}
          onClick={onClose}
          aria-label="Dismiss"
        >
          <X size={12} weight="regular" />
        </button>
      )}
    </div>
  );
}
