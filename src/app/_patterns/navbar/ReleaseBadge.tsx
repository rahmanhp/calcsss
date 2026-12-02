"use client";

import { useState } from "react";
import { formatReleasedAgo, formatShortDate } from "@/app/_utils/changelog";
import { TooltipTrigger } from "@/app/_components/tooltip";
import styles from "./ReleaseBadge.module.css";

interface ReleaseBadgeProps {
  version: string;
  isoDate: string | null;
  onOpenChangelog: () => void;
}

/** `v2.0.0 · 2 Dec 2026` — the relative tooltip is computed on hover, in the visitor's time zone. */
export function ReleaseBadge({ version, isoDate, onOpenChangelog }: ReleaseBadgeProps) {
  const [tooltip, setTooltip] = useState("Open the changelog");
  const refreshTooltip = () => {
    if (isoDate) setTooltip(formatReleasedAgo(isoDate));
  };

  return (
    <TooltipTrigger label={tooltip} position="bottom">
      <button
        type="button"
        className={`${styles.releaseBadge} pressable`}
        // The name starts with the visible text (WCAG 2.5.3 Label in Name).
        aria-label={`v${version}${isoDate ? ` ${formatShortDate(isoDate)}` : ""}, open the changelog`}
        aria-haspopup="dialog"
        onMouseEnter={refreshTooltip}
        onFocus={refreshTooltip}
        onClick={onOpenChangelog}
      >
        <span className={styles.dot} aria-hidden="true" />
        <span className={styles.version}>v{version}</span>
        {isoDate && (
          <>
            <span className={styles.separator} aria-hidden="true">·</span>
            <time className={styles.date} dateTime={isoDate}>{formatShortDate(isoDate)}</time>
          </>
        )}
      </button>
    </TooltipTrigger>
  );
}
