"use client";

import { useEffect, useRef, useState, type ReactNode, type SyntheticEvent } from "react";
import { X } from "@phosphor-icons/react";
import { ButtonIcon } from "@/app/_components/button";
import styles from "./Dialog.module.css";

const CLOSE_ANIMATION_MS = 150;

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

export function Dialog({ title, onClose, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  const handleCloseClick = () => {
    setIsClosing(true);
    dialogRef.current?.close();
    setTimeout(onClose, CLOSE_ANIMATION_MS);
  };

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    handleCloseClick();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-label={title}
      onCancel={handleCancel}
    >
      <div className={styles.header}>
        <h2 className={styles.title}>{title}</h2>
        <span className={isClosing ? styles.iconClosing : undefined}>
          <ButtonIcon
            icon={<X size={16} weight="regular" />}
            label={`Close ${title}`}
            size="small"
            onClick={handleCloseClick}
          />
        </span>
      </div>
      <div className={styles.content}>
        <div className={styles.contentScroll}>
          {children}
        </div>
      </div>
    </dialog>
  );
}
