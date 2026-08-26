"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Flip } from "gsap/Flip";
import gsap from "gsap";
import { ArrowLeft, Check, Copy, MathOperations, Trash, X } from "@phosphor-icons/react";
import { usePressableProps } from "@/app/_hooks/usePressableState";
import { formatResultString, tokensToDisplayTokens } from "@/app/_utils/calculatorDisplay";
import { formatFullTimestamp, formatRelativeTime, HISTORY_LIMIT, type HistoryEntry } from "@/app/_utils/calculatorHistory";
import { stringToTokens } from "@/app/_utils/calculatorToken";
import { MOTION_DURATION } from "@/app/_utils/motion";
import { ButtonIcon, ButtonIconHelper } from "@/app/_components/button";
import { TooltipTrigger } from "@/app/_components/tooltip";
import styles from "./PanelHistory.module.css";

gsap.registerPlugin(Flip);

interface PanelHistoryProps {
  entries: HistoryEntry[];
  maxHeight?: number | null;
  canAnimate: boolean;
  onClose: () => void;
  onClearHistory: () => void;
  onUseValue: (value: string) => void;
  onOverflowSettled: () => void;
  onScrollToCalculator: () => void;
}

const COPIED_RESET_MS = 3000;
const RELATIVE_TIME_REFRESH_MS = 1000;

interface HistoryEntryRowProps {
  entry: HistoryEntry;
  isCopied: boolean;
  onUseValue: (value: string) => void;
  onCopy: (entry: HistoryEntry) => void;
}

function HistoryEntryRow({ entry, isCopied, onUseValue, onCopy }: HistoryEntryRowProps) {
  const { pressableProps: expressionPressableProps } = usePressableProps<HTMLDivElement>();
  const { pressableProps: resultPressableProps } = usePressableProps<HTMLDivElement>();

  return (
    <li className={styles.entry}>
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
            {...expressionPressableProps}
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
            {...resultPressableProps}
          >
            {formatResultString(entry.result)}
          </div>
        </TooltipTrigger>
      </div>
      <div className={styles.entryFooter}>
        <TooltipTrigger label={isCopied ? "Copied!" : "Copy"}>
          <ButtonIconHelper
            icon={isCopied ? <Check weight="bold" /> : <Copy weight="regular" />}
            label={isCopied ? "Copied" : "Copy"}
            inverse
            disabled={isCopied}
            onClick={() => onCopy(entry)}
          />
        </TooltipTrigger>
        <TooltipTrigger label={formatFullTimestamp(entry.timestamp)}>
          <span className={styles.timestamp}>{formatRelativeTime(entry.timestamp)}</span>
        </TooltipTrigger>
      </div>
    </li>
  );
}

export function PanelHistory({
  entries,
  maxHeight,
  canAnimate,
  onClose,
  onClearHistory,
  onUseValue,
  onOverflowSettled,
  onScrollToCalculator,
}: PanelHistoryProps) {
  const [, forceRerender] = useState(0);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const swapRef = useRef<HTMLDivElement>(null);
  const [renderEntries, setRenderEntries] = useState<HistoryEntry[]>(entries);
  const isFirstRenderRef = useRef(true);
  const isEmpty = entries.length === 0;
  const previousIsEmptyRef = useRef(isEmpty);

  useEffect(() => {
    if (entries.length === 0) return;
    const interval = setInterval(() => forceRerender((tick) => tick + 1), RELATIVE_TIME_REFRESH_MS);
    return () => clearInterval(interval);
  }, [entries.length]);

  useLayoutEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      setRenderEntries(entries.slice(0, HISTORY_LIMIT));
      return;
    }

    if (!canAnimate) {
      setRenderEntries(entries.slice(0, HISTORY_LIMIT));
      if (entries.length > HISTORY_LIMIT) onOverflowSettled();
      return;
    }

    const listNode = listRef.current;
    if (!listNode) {
      setRenderEntries(entries.slice(0, HISTORY_LIMIT));
      return;
    }

    const state = Flip.getState(listNode.children);
    const hasOverflow = entries.length > HISTORY_LIMIT;
    setRenderEntries(entries);

    requestAnimationFrame(() => {
      const targets = listRef.current?.children;
      if (!targets) return;

      const gapValue = parseFloat(getComputedStyle(listNode).rowGap || "0");

      Flip.from(state, {
        targets,
        duration: MOTION_DURATION,
        ease: "none",
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            { y: (_i: number, target: Element) => -(target.getBoundingClientRect().height + gapValue), opacity: 0 },
            { y: 0, opacity: 1, duration: MOTION_DURATION, ease: "none" }
          ),
      });

      if (hasOverflow) {
        const excessNode = listRef.current?.lastElementChild;
        if (excessNode) {
          gsap.to(excessNode, {
            y: excessNode.getBoundingClientRect().height + gapValue,
            opacity: 0,
            duration: MOTION_DURATION,
            ease: "none",
            onComplete: onOverflowSettled,
          });
        }
      }
    });
  }, [entries, onOverflowSettled, canAnimate]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    };
  }, []);

  useLayoutEffect(() => {
    if (previousIsEmptyRef.current === isEmpty) return;
    previousIsEmptyRef.current = isEmpty;
    const node = swapRef.current;
    if (!node) return;
    gsap.fromTo(node, { opacity: 0 }, { opacity: 1, duration: MOTION_DURATION, ease: "none" });
  }, [isEmpty]);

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
    <div className={styles.panelHistory} style={maxHeight ? { height: maxHeight } : undefined}>
      <div className={styles.header}>
        <div className={styles.headerLeft}>
          <div className={styles.backButtonWrapper}>
            <TooltipTrigger label="Go to calculator">
              <ButtonIcon
                icon={<ArrowLeft weight="regular" />}
                label="Back to calculator"
                size="small"
                inverse
                onClick={onScrollToCalculator}
              />
            </TooltipTrigger>
          </div>
          <span className={styles.title}>History</span>
        </div>
        <div className={styles.headerActions}>
          <TooltipTrigger label={entries.length === 0 ? "Nothing yet to delete" : "Delete all calculations"}>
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
      <div className={styles.contentWrapper}>
        {isEmpty ? (
          <div ref={swapRef} className={styles.emptyState}>
            <MathOperations className={styles.emptyIcon} weight="regular" aria-hidden="true" />
            <div className={styles.emptyInfo}>
              <p className={styles.emptyTitle}>No calculations yet</p>
              <p className={styles.emptyCaption}>Go make your first calculation.</p>
            </div>
          </div>
        ) : (
          <div ref={swapRef} className={styles.content}>
            <div className={styles.contentScroll}>
            <ul ref={listRef} className={styles.list}>
              {renderEntries.map((entry) => (
                <HistoryEntryRow
                  key={entry.id}
                  entry={entry}
                  isCopied={copiedId === entry.id}
                  onUseValue={onUseValue}
                  onCopy={handleCopy}
                />
              ))}
            </ul>
          </div>
        </div>
        )}
      </div>
    </div>
  );
}
