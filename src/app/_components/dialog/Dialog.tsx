"use client";

import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type SyntheticEvent } from "react";
import { CancelStrokeIcon, CancelSolidIcon } from "@liteds/icons-react";
import { ButtonIcon } from "@/app/_components/button";
import styles from "./Dialog.module.css";
import { StateIcon } from "@/app/_components/icon";
import { useI18n } from "@/app/_i18n";

const CLOSE_ANIMATION_MS = 150;

interface DialogProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: ReactNode;
}

/** Modal dialog: centered on desktop, a bottom sheet on phones. */
export function Dialog({ title, subtitle, onClose, children }: DialogProps) {
  const { m, format } = useI18n();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    if (!dialog.open) dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.({ preventScroll: true });
    };
  }, []);

  useEffect(() => {
    if (!isClosing) return;
    dialogRef.current?.close();
    const timer = setTimeout(() => onCloseRef.current(), CLOSE_ANIMATION_MS);
    return () => clearTimeout(timer);
  }, [isClosing]);

  const requestClose = () => setIsClosing(true);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    requestClose();
  };

  // A click whose target is the <dialog> itself landed on the backdrop.
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) requestClose();
  };

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby="dialog-title"
      data-closing={isClosing}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div className={styles.header}>
        <div className={styles.heading}>
          <h2 id="dialog-title" className={styles.title}>{title}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        <ButtonIcon icon={<StateIcon stroke={CancelStrokeIcon} solid={CancelSolidIcon} />} label={format(m.common.closeNamed, { name: title })} size="small" onClick={requestClose} />
      </div>
      {/* Long content scrolls, so keyboard users must be able to focus it to scroll (WCAG 2.1.1). */}
      <div className={styles.content} role="region" aria-labelledby="dialog-title" tabIndex={0}>
        {children}
      </div>
    </dialog>
  );
}
