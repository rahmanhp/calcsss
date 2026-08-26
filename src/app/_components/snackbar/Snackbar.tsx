"use client";

import { X } from "@phosphor-icons/react";
import { usePressableProps } from "@/app/_hooks/usePressableState";
import styles from "./Snackbar.module.css";

type SnackbarTheme = "light" | "dark";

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
  const { pressableProps } = usePressableProps<HTMLButtonElement>();

  return (
    <div className={styles.snackbar} data-theme={theme} role="status">
      <span className={styles.label}>{message}</span>
      {hasIconClose && (
        <button
          type="button"
          className={`${styles.closeButton} pressable`}
          aria-label="Dismiss"
          onClick={onClose}
          {...pressableProps}
        >
          <X size={12} weight="regular" />
        </button>
      )}
    </div>
  );
}
