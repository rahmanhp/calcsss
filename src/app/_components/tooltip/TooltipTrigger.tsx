"use client";

import { useState, type ReactNode } from "react";
import { Tooltip } from "./Tooltip";
import styles from "./TooltipTrigger.module.css";

type TooltipPosition = "top" | "bottom";

interface TooltipTriggerProps {
  label: string;
  position?: TooltipPosition;
  children: ReactNode;
}

export function TooltipTrigger({ label, position = "top", children }: TooltipTriggerProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <span
      className={styles.tooltipTrigger}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
      onFocus={() => setIsVisible(true)}
      onBlur={() => setIsVisible(false)}
    >
      {children}
      {isVisible && (
        <span className={position === "bottom" ? styles.tooltipAnchorBottom : styles.tooltipAnchorTop}>
          <Tooltip message={label} />
        </span>
      )}
    </span>
  );
}
