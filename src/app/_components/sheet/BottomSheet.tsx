"use client";

import { useCallback, useEffect, useRef, useState, type MouseEvent, type PointerEvent, type ReactNode, type SyntheticEvent } from "react";
import styles from "./BottomSheet.module.css";

const CLOSE_ANIMATION_MS = 200;
const DRAG_CLOSE_THRESHOLD_PX = 96;

interface BottomSheetProps {
  title: string;
  onClose: () => void;
  /** "auto" hugs short content (e.g. the date picker) instead of the fixed history height. */
  size?: "fixed" | "auto";
  children: ReactNode | ((requestClose: () => void) => ReactNode);
}

export function BottomSheet({ title, onClose, size = "fixed", children }: BottomSheetProps) {
  const sheetRef = useRef<HTMLDialogElement>(null);
  const dragStartYRef = useRef<number | null>(null);
  const dragOffsetRef = useRef(0);
  const onCloseRef = useRef(onClose);
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const sheet = sheetRef.current;
    if (!sheet) return;
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    // React StrictMode re-runs this effect in development while the dialog is still open;
    // older Safari throws when showModal() is called on an already-open dialog.
    if (!sheet.open) sheet.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus?.();
    };
  }, []);

  // Closing is a state change; the DOM work (closing the <dialog> and unmounting after
  // the exit transition) happens in an effect, so requestClose is safe to hand to
  // render-prop children.
  const requestClose = useCallback(() => setIsClosing(true), []);

  useEffect(() => {
    if (!isClosing) return;
    sheetRef.current?.close();
    const timer = setTimeout(() => onCloseRef.current(), CLOSE_ANIMATION_MS);
    return () => clearTimeout(timer);
  }, [isClosing]);

  const handleCancel = (event: SyntheticEvent<HTMLDialogElement>) => {
    event.preventDefault();
    requestClose();
  };

  // A click whose target is the <dialog> itself landed on the backdrop.
  const handleBackdropClick = (event: MouseEvent<HTMLDialogElement>) => {
    if (event.target === sheetRef.current) requestClose();
  };

  const handleDragStart = (event: PointerEvent<HTMLDivElement>) => {
    dragStartYRef.current = event.clientY;
    dragOffsetRef.current = 0;
    event.currentTarget.setPointerCapture(event.pointerId);
    sheetRef.current?.setAttribute("data-dragging", "true");
  };

  const handleDragMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null || !sheetRef.current) return;
    dragOffsetRef.current = Math.max(0, event.clientY - dragStartYRef.current);
    sheetRef.current.style.transform = `translateY(${dragOffsetRef.current}px)`;
  };

  const handleDragEnd = () => {
    if (dragStartYRef.current === null || !sheetRef.current) return;
    dragStartYRef.current = null;
    sheetRef.current.removeAttribute("data-dragging");
    if (dragOffsetRef.current > DRAG_CLOSE_THRESHOLD_PX) {
      // The drag offset is an inline style, which would override the closing class and
      // freeze the sheet in place; hand the exit position to the inline style instead so
      // it slides down from where the finger let go.
      sheetRef.current.style.transform = "translateY(100%)";
      requestClose();
      return;
    }
    sheetRef.current.style.transform = "";
  };

  return (
    <dialog
      ref={sheetRef}
      className={styles.bottomSheet}
      aria-label={title}
      data-closing={isClosing}
      data-size={size}
      onCancel={handleCancel}
      onClick={handleBackdropClick}
    >
      <div
        className={styles.handle}
        onPointerDown={handleDragStart}
        onPointerMove={handleDragMove}
        onPointerUp={handleDragEnd}
        onPointerCancel={handleDragEnd}
      >
        <span className={styles.grabber} aria-hidden="true" />
      </div>
      <div className={styles.content}>
        {typeof children === "function" ? children(requestClose) : children}
      </div>
    </dialog>
  );
}
