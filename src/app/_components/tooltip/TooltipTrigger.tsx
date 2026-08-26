"use client";

import { useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Tooltip } from "./Tooltip";
import styles from "./TooltipTrigger.module.css";

type TooltipPosition = "top" | "bottom";

interface TooltipTriggerProps {
  label: string;
  position?: TooltipPosition;
  children: ReactNode;
}

interface TooltipCoords {
  top: number;
  left: number;
}

export function TooltipTrigger({ label, position = "top", children }: TooltipTriggerProps) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const [coords, setCoords] = useState<TooltipCoords | null>(null);
  const isPointerInteractionRef = useRef(false);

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

  const showTooltipOnFocus = () => {
    if (isPointerInteractionRef.current) return;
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
