"use client";

import { useEffect, useLayoutEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type RefObject } from "react";
import { createPortal } from "react-dom";
import { DatePicker } from "./DatePicker";
import styles from "./DatePickerPopover.module.css";

const VIEWPORT_MARGIN_PX = 8;
const ANCHOR_GAP_PX = 8;

interface DatePickerPopoverProps {
  label: string;
  value: string;
  /** The field the popover opens under. */
  anchorRef: RefObject<HTMLElement | null>;
  /** Gets focus back when the popover closes from inside (Escape or a pick). */
  returnFocusRef: RefObject<HTMLElement | null>;
  onSelect: (isoDate: string) => void;
  onClose: () => void;
}

/**
 * Desktop/laptop date picker: a non-modal <dialog> in a portal (so the calculator panel
 * never clips it), fixed under its field and flipped above when there is no room below.
 * An open <dialog> also pauses the calculator's global shortcuts.
 */
export function DatePickerPopover({ label, value, anchorRef, returnFocusRef, onSelect, onClose }: DatePickerPopoverProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const onCloseRef = useRef(onClose);
  const [position, setPosition] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.show?.();

    const place = () => {
      const anchor = anchorRef.current;
      if (!anchor) return;
      const anchorRect = anchor.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = dialog;
      const below = anchorRect.bottom + ANCHOR_GAP_PX;
      const above = anchorRect.top - ANCHOR_GAP_PX - height;
      const fitsBelow = below + height <= window.innerHeight - VIEWPORT_MARGIN_PX;
      const top = fitsBelow || above < VIEWPORT_MARGIN_PX ? below : above;
      const maxLeft = window.innerWidth - width - VIEWPORT_MARGIN_PX;
      setPosition({ top, left: Math.max(VIEWPORT_MARGIN_PX, Math.min(anchorRect.left, maxLeft)) });
    };

    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      if (dialog.open) dialog.close?.();
    };
  }, [anchorRef]);

  // Light dismiss: a press anywhere outside the popover and its field closes it.
  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!target || dialogRef.current?.contains(target) || anchorRef.current?.contains(target)) return;
      onCloseRef.current();
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [anchorRef]);

  const closeAndReturnFocus = () => {
    onClose();
    returnFocusRef.current?.focus({ preventScroll: true });
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDialogElement>) => {
    if (event.key !== "Escape") return;
    event.preventDefault();
    event.stopPropagation();
    closeAndReturnFocus();
  };

  // Tabbing out of the popover closes it, like a native select.
  const handleBlur = (event: FocusEvent<HTMLDialogElement>) => {
    const next = event.relatedTarget as Node | null;
    if (next && !dialogRef.current?.contains(next) && !anchorRef.current?.contains(next)) onClose();
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className={styles.popover}
      aria-label={label}
      data-placed={position !== null}
      style={position ? { top: position.top, left: position.left } : undefined}
      onKeyDown={handleKeyDown}
      onBlur={handleBlur}
    >
      <DatePicker
        value={value}
        autoFocus
        onSelect={(isoDate) => {
          onSelect(isoDate);
          closeAndReturnFocus();
        }}
      />
    </dialog>,
    document.body
  );
}
