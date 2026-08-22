"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Copy, MathOperations, X } from "@phosphor-icons/react";
import { tokenizeForDisplay } from "@/app/_utils/calculatorDisplay";
import { formatFullTimestamp, formatRelativeTime, type HistoryEntry } from "@/app/_utils/calculatorHistory";
import { ButtonIcon, ButtonIconHelper } from "@/app/_components/button";
import { useSnackbar } from "@/app/_components/snackbar";
import { Tooltip } from "@/app/_components/tooltip";
import styles from "./PanelHistory.module.css";

interface PanelHistoryProps {
  entries: HistoryEntry[];
  onClose: () => void;
}

const COPIED_RESET_MS = 3000;
const RELATIVE_TIME_REFRESH_MS = 1000;

function TooltipTrigger({ label, children }: { label: string; children: ReactNode }) {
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
        <span className={styles.tooltipAnchor}>
          <Tooltip message={label} />
        </span>
      )}
    </span>
  );
}

export function PanelHistory({ entries, onClose }: PanelHistoryProps) {
  const [, forceRerender] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    if (entries.length === 0) return;
    const interval = setInterval(() => forceRerender((tick) => tick + 1), RELATIVE_TIME_REFRESH_MS);
    return () => clearInterval(interval);
  }, [entries.length]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, []);

  const handleCopy = async (entry: HistoryEntry) => {
    if (copiedId === entry.id) return;
    try {
      await navigator.clipboard.writeText(`${entry.expression}=${entry.result}`);
    } catch {
      return;
    }
    showSnackbar("Copied calculation");
    setCopiedId(entry.id);
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = setTimeout(() => setCopiedId(null), COPIED_RESET_MS);
  };

  return (
    <div className={styles.panelHistory}>
      <div className={styles.header}>
        <span className={styles.title}>History</span>
        <ButtonIcon
          icon={<X weight="regular" />}
          label="Close history"
          size="small"
          inverse
          onClick={onClose}
        />
      </div>
      {entries.length === 0 ? (
        <div className={styles.emptyState}>
          <MathOperations className={styles.emptyIcon} weight="regular" aria-hidden="true" />
          <div className={styles.emptyInfo}>
            <p className={styles.emptyTitle}>No calculations yet</p>
            <p className={styles.emptyCaption}>Go make your first calculation.</p>
          </div>
        </div>
      ) : (
        <div className={styles.content}>
          <div className={styles.contentScroll}>
            <ul className={styles.list}>
              {entries.map((entry) => (
                <li key={entry.id} className={styles.entry}>
                  <div className={styles.entryExpression}>
                    {tokenizeForDisplay(entry.expression).map((token, index) => (
                      <span key={index} className={token.type === "operator" ? styles.operator : styles.value}>
                        {token.text}
                      </span>
                    ))}
                    <span className={styles.equals}>=</span>
                  </div>
                  <span className={styles.result}>{entry.result}</span>
                  <div className={styles.entryFooter}>
                    <TooltipTrigger label="Copy">
                      <ButtonIconHelper
                        icon={copiedId === entry.id ? <Check weight="bold" /> : <Copy weight="regular" />}
                        label="Copy calculation"
                        inverse
                        disabled={copiedId === entry.id}
                        onClick={() => handleCopy(entry)}
                      />
                    </TooltipTrigger>
                    <TooltipTrigger label={formatFullTimestamp(entry.timestamp)}>
                      <span className={styles.timestamp}>{formatRelativeTime(entry.timestamp)}</span>
                    </TooltipTrigger>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
}
