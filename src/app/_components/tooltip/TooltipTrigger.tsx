"use client";

import { useLayoutEffect, useRef, useState, type FocusEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Tooltip } from "./Tooltip";
import styles from "./TooltipTrigger.module.css";

type TooltipPosition = "top" | "bottom";

interface TooltipTriggerProps {
  label: string;
  position?: TooltipPosition;
  children: ReactNode;
}

const VIEWPORT_MARGIN = 8;

interface TooltipCoords {
  top: number;
  left: number;
}

export function TooltipTrigger({ label, position = "top", children }: TooltipTriggerProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);
  const isPointerInteractionRef = useRef(false);

  // Keep the tooltip inside the viewport, e.g. for icon buttons at the right edge on mobile.
  useLayoutEffect(() => {
    const anchor = anchorRef.current;
    if (!coords || !anchor) return;
    const rect = anchor.getBoundingClientRect();
    const overflowRight = rect.right - (window.innerWidth - VIEWPORT_MARGIN);
    const overflowLeft = VIEWPORT_MARGIN - rect.left;
    const shift = overflowRight > 0 ? -overflowRight : overflowLeft > 0 ? overflowLeft : 0;
    if (shift !== 0) setCoords({ ...coords, left: coords.left + shift });
  }, [coords]);

  const showTooltip = () => {
    const rect = triggerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setCoords({
      top: position === "bottom" ? rect.bottom + 8 : rect.top - 8,
      left: rect.left + rect.width / 2,
    });
  };

  const showTooltipOnHover = () => {
    const isHoverCapable = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!isHoverCapable) return;
    showTooltip();
  };

  // Only keyboard focus shows the tooltip: focus restored by a closing sheet or dialog
  // after a tap is not :focus-visible and should stay quiet.
  const showTooltipOnFocus = (event: FocusEvent<HTMLSpanElement>) => {
    if (isPointerInteractionRef.current) return;
    const target = event.target as HTMLElement;
    try {
      if (!target.matches(":focus-visible")) return;
    } catch {
      // Older engines without :focus-visible fall back to always showing it.
    }
    showTooltip();
  };

  const hideTooltip = () => setCoords(null);

  return (
    <span
      ref={triggerRef}
      className={styles.tooltipTrigger}
      onMouseEnter={showTooltipOnHover}
      onMouseLeave={hideTooltip}
      onPointerDown={() => {
        isPointerInteractionRef.current = true;
      }}
      onFocus={showTooltipOnFocus}
      onBlur={() => {
        hideTooltip();
        isPointerInteractionRef.current = false;
      }}
    >
      {children}
      {coords &&
        createPortal(
          <span
            ref={anchorRef}
            className={position === "bottom" ? styles.tooltipAnchorBottom : styles.tooltipAnchorTop}
            style={{ top: coords.top, left: coords.left }}
          >
            <Tooltip message={label} />
          </span>,
          document.body
        )}
    </span>
  );
}
