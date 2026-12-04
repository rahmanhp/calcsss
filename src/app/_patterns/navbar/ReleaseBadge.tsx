"use client";

import { useState } from "react";
import { daysSinceRelease, formatShortDate } from "@/app/_utils/changelog";
import { TooltipTrigger } from "@/app/_components/tooltip";
import styles from "./ReleaseBadge.module.css";
import { useI18n } from "@/app/_i18n";

interface ReleaseBadgeProps {
  version: string;
  isoDate: string | null;
  onOpenChangelog: () => void;
}

/** `v2.0.0 · 2 Dec 2026` — the relative tooltip is computed on hover, in the visitor's time zone. */
export function ReleaseBadge({ version, isoDate, onOpenChangelog }: ReleaseBadgeProps) {
  const { m, intl, format, plural } = useI18n();
  const [releasedAgo, setReleasedAgo] = useState<string | null>(null);
  const refreshTooltip = () => {
    if (!isoDate) return;
    const days = daysSinceRelease(isoDate);
    setReleasedAgo(
      days === 0 ? m.release.releasedToday : days === 1 ? m.release.releasedYesterday : plural(m.release.releasedDaysAgo, days)
    );
  };
  const shortDate = isoDate ? formatShortDate(isoDate, intl) : null;

  return (
    <TooltipTrigger label={releasedAgo ?? m.release.openChangelog} position="bottom">
      <button
        type="button"
        className={`${styles.releaseBadge} pressable`}
        // The name starts with the visible text (WCAG 2.5.3 Label in Name).
        aria-label={format(m.release.badgeLabel, { version, date: shortDate ?? "" }).replace(/ +,/, ",")}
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
            <time className={styles.date} dateTime={isoDate}>{shortDate}</time>
          </>
        )}
      </button>
    </TooltipTrigger>
  );
}
