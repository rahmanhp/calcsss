"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import styles from "./Tooltip.module.css";

type TooltipTheme = "light" | "dark";

interface TooltipProps {
  message: string;
  theme?: TooltipTheme;
}

interface TooltipBoxSize {
  width: number;
  height: number;
}

const LABEL_TRANSITION_MS = 150;

export function Tooltip({ message, theme = "dark" }: TooltipProps) {
  const [displayMessage, setDisplayMessage] = useState(message);
  const [isFading, setIsFading] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const prevSizeRef = useRef<TooltipBoxSize | null>(null);

  useEffect(() => {
    if (message === displayMessage) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Label changes cross-fade: the old label fades out before displayMessage switches.
    setIsFading(true);
    timeoutRef.current = setTimeout(() => {
      setDisplayMessage(message);
      setIsFading(false);
    }, LABEL_TRANSITION_MS);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [message, displayMessage]);

  useLayoutEffect(() => {
    const node = boxRef.current;
    if (!node) return;

    const prevSize = prevSizeRef.current;
    node.style.width = "";
    node.style.height = "";
    const nextRect = node.getBoundingClientRect();
    const hasSizeChanged = prevSize && (prevSize.width !== nextRect.width || prevSize.height !== nextRect.height);

    if (hasSizeChanged && prevSize) {
      node.style.width = `${prevSize.width}px`;
      node.style.height = `${prevSize.height}px`;
      void node.offsetWidth;
      node.style.width = `${nextRect.width}px`;
      node.style.height = `${nextRect.height}px`;
    }

    prevSizeRef.current = { width: nextRect.width, height: nextRect.height };
  }, [displayMessage]);

  return (
    <div ref={boxRef} className={styles.tooltip} data-theme={theme} role="tooltip">
      <span className={styles.label} data-fading={isFading}>{displayMessage}</span>
    </div>
  );
}
