"use client";

import { X } from "@phosphor-icons/react";
import { usePressableProps } from "@/app/_hooks/usePressableState";
import { Button } from "@/app/_components/button";
import styles from "./CardNotification.module.css";

type CardNotificationTheme = "light" | "dark";

interface CardNotificationProps {
  title: string;
  caption: string;
  label: string;
  theme?: CardNotificationTheme;
  hasIconClose?: boolean;
  onClose?: () => void;
  onLabelClick?: () => void;
}

export function CardNotification({
  title,
  caption,
  label,
  theme = "dark",
  hasIconClose = true,
  onClose,
  onLabelClick,
}: CardNotificationProps) {
  const { pressableProps: closeButtonProps } = usePressableProps<HTMLButtonElement>();

  return (
    <div className={styles.cardNotification} data-theme={theme} role="status">
      <div className={styles.header}>
        <div className={styles.titleIcon}>
          <span className={styles.title}>{title}</span>
          {hasIconClose && (
            <button
              type="button"
              className={`${styles.closeButton} pressable`}
              aria-label="Dismiss"
              onClick={onClose}
              {...closeButtonProps}
            >
              <X size={16} weight="regular" />
            </button>
          )}
        </div>
        <span className={styles.caption}>{caption}</span>
      </div>
      <Button
        href="#"
        theme={theme}
        variant="brand"
        size="small"
        fullWidth
        onClick={(event) => {
          event.preventDefault();
          onLabelClick?.();
        }}
      >
        {label}
      </Button>
    </div>
  );
}
