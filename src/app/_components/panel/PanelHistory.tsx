"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Copy, MathOperations, Trash, X } from "@phosphor-icons/react";
import { tokensToDisplayTokens } from "@/app/_utils/calculatorDisplay";
import { formatFullTimestamp, formatRelativeTime, type HistoryEntry } from "@/app/_utils/calculatorHistory";
import { stringToTokens } from "@/app/_utils/calculatorToken";
import { ButtonIcon, ButtonIconHelper } from "@/app/_components/button";
import { TooltipTrigger } from "@/app/_components/tooltip";
import styles from "./PanelHistory.module.css";

interface PanelHistoryProps {
  entries: HistoryEntry[];
  maxHeight?: number | null;
  onClose: () => void;
  onClearHistory: () => void;
  onUseValue: (value: string) => void;
}

const COPIED_RESET_MS = 3000;
const RELATIVE_TIME_REFRESH_MS = 1000;

export function PanelHistory({ entries, maxHeight, onClose, onClearHistory, onUseValue }: PanelHistoryProps) {
  const [, forceRerender] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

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
    setCopiedId(entry.id);
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    copiedTimerRef.current = setTimeout(() => setCopiedId(null), COPIED_RESET_MS);
  };

  return (
    <div className={styles.panelHistory} style={maxHeight ? { maxHeight } : undefined}>
      <div className={styles.header}>
        <span className={styles.title}>History</span>
        <div className={styles.headerActions}>
          <TooltipTrigger label="Delete all calculations">
            <ButtonIcon
              icon={<Trash weight="regular" />}
              label="Clear history"
              size="small"
              inverse
              disabled={entries.length === 0}
              onClick={onClearHistory}
            />
          </TooltipTrigger>
          <TooltipTrigger label="Close history">
            <ButtonIcon
              icon={<X weight="regular" />}
              label="Close history"
              size="small"
              inverse
              onClick={onClose}
            />
          </TooltipTrigger>
        </div>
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
                  <div className={styles.entryRow}>
                    <TooltipTrigger label="Reuse this expression">
                      <div
                        className={`${styles.entryExpression} pressable`}
                        role="button"
                        tabIndex={0}
                        aria-label="Reuse this expression"
                        onClick={() => onUseValue(entry.expression)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onUseValue(entry.expression);
                          }
                        }}
                      >
                        {tokensToDisplayTokens(stringToTokens(entry.expression)).map((token, index) => (
                          <span key={index} className={token.type === "operator" ? styles.operator : styles.value}>
                            {token.text}
                          </span>
                        ))}
                      </div>
                    </TooltipTrigger>
                    <div className={styles.equals}>=</div>
                    <TooltipTrigger label="Reuse this result">
                      <div
                        className={`${styles.result} pressable`}
                        role="button"
                        tabIndex={0}
                        aria-label="Reuse this result"
                        onClick={() => onUseValue(entry.result)}
                        onKeyDown={(event) => {
                          if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onUseValue(entry.result);
                          }
                        }}
                      >
                        {entry.result}
                      </div>
                    </TooltipTrigger>
                  </div>
                  <div className={styles.entryFooter}>
                    <TooltipTrigger label={copiedId === entry.id ? "Copied!" : "Copy"}>
                      <ButtonIconHelper
                        icon={copiedId === entry.id ? <Check weight="bold" /> : <Copy weight="regular" />}
                        label={copiedId === entry.id ? "Copied" : "Copy"}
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
