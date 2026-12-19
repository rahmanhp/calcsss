"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Flip } from "gsap/Flip";
import gsap from "gsap";
import { CancelStrokeIcon, CancelSolidIcon, CheckStrokeIcon, CheckSolidIcon, CopyStrokeIcon, CopySolidIcon, MagnifyingStrokeIcon, MathStrokeIcon, PinStrokeIcon, PinSolidIcon, TrashStrokeIcon, TrashSolidIcon } from "@liteds/icons-react";
import { usePressableProps } from "@/app/_hooks/usePressableState";
import { formatResultString, tokensToDisplayTokens } from "@/app/_utils/calculatorDisplay";
import {
  filterHistory,
  findOverflowEntryId,
  formatFullTimestamp,
  formatRelativeTime,
  getHistoryDayLabel,
  HISTORY_LIMIT,
  type HistoryEntry,
  type HistoryFilter,
} from "@/app/_utils/calculatorHistory";
import { stringToTokens } from "@/app/_utils/calculatorToken";
import { MOTION_DURATION } from "@/app/_utils/motion";
import { ButtonIcon } from "@/app/_components/button";
import { TooltipTrigger } from "@/app/_components/tooltip";
import styles from "./PanelHistory.module.css";
import { StateIcon } from "@/app/_components/icon";
import { useI18n } from "@/app/_i18n";

gsap.registerPlugin(Flip);

interface PanelHistoryProps {
  entries: HistoryEntry[];
  hasCloseButton?: boolean;
  canAnimate: boolean;
  onClose?: () => void;
  onClearHistory: () => void;
  onUseValue: (value: string) => void;
  onTogglePin?: (id: string) => void;
  onOverflowSettled: () => void;
}

const COPIED_RESET_MS = 3000;
const RELATIVE_TIME_REFRESH_MS = 1000;
const FILTERS: HistoryFilter[] = ["all", "pinned", "today"];

interface HistoryEntryRowProps {
  entry: HistoryEntry;
  dayLabel: string | null;
  isCopied: boolean;
  onUseValue: (value: string) => void;
  onCopy: (entry: HistoryEntry) => void;
  onTogglePin?: (id: string) => void;
}


/** Long results get a smaller font in the list so they wrap less. */
function getResultLength(formattedResult: string): "long" | "xlong" | undefined {
  if (formattedResult.length > 20) return "xlong";
  if (formattedResult.length > 12) return "long";
  return undefined;
}

function HistoryEntryRow({ entry, dayLabel, isCopied, onUseValue, onCopy, onTogglePin }: HistoryEntryRowProps) {
  const { m, intl } = useI18n();
  const historyLocale = { intl, today: m.common.today, yesterday: m.common.yesterday, justNow: m.history.justNow };
  const { pressableProps: expressionPressableProps } = usePressableProps<HTMLDivElement>();
  const { pressableProps: resultPressableProps } = usePressableProps<HTMLDivElement>();

  const activateOnKey = (value: string) => (event: React.KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onUseValue(value);
    }
  };

  const formattedResult = formatResultString(entry.result);

  return (
    <li className={styles.entry} data-entry-id={entry.id}>
      {dayLabel && <p className={styles.dayLabel}>{dayLabel}</p>}
      <div className={styles.entryBody}>
        <div className={styles.entryValues}>
          <TooltipTrigger label={m.history.reuseExpression}>
            <div
              className={`${styles.entryExpression} pressable`}
              role="button"
              tabIndex={0}
              aria-label={m.history.reuseExpression}
              onClick={() => onUseValue(entry.expression)}
              onKeyDown={activateOnKey(entry.expression)}
              {...expressionPressableProps}
            >
              {tokensToDisplayTokens(stringToTokens(entry.expression)).map((token, index) => (
                <span key={index} className={token.type === "operator" ? styles.operator : styles.value}>
                  {token.text}
                </span>
              ))}
            </div>
          </TooltipTrigger>
          <div className={styles.resultRow}>
            <span className={styles.equals} aria-hidden="true">=</span>
            <TooltipTrigger label={m.history.reuseResult}>
              <div
                className={`${styles.result} pressable`}
                role="button"
                tabIndex={0}
                aria-label={m.history.reuseResult}
                onClick={() => onUseValue(entry.result)}
                onKeyDown={activateOnKey(entry.result)}
                data-length={getResultLength(formattedResult)}
                {...resultPressableProps}
              >
                {formattedResult}
              </div>
            </TooltipTrigger>
          </div>
        </div>
        <div className={styles.entryMeta}>
          <div className={styles.entryActions} data-pinned={entry.pinned === true}>
            <TooltipTrigger label={isCopied ? m.common.copiedTooltip : m.common.copy}>
              <ButtonIcon
                icon={isCopied ? <StateIcon stroke={CheckStrokeIcon} solid={CheckSolidIcon} /> : <StateIcon stroke={CopyStrokeIcon} solid={CopySolidIcon} />}
                label={isCopied ? m.common.copied : m.common.copy}
                size="small"
                disabled={isCopied}
                onClick={() => onCopy(entry)}
              />
            </TooltipTrigger>
            {onTogglePin && (
              <TooltipTrigger label={entry.pinned ? m.history.unpin : m.history.pin}>
                <ButtonIcon
                  icon={<StateIcon stroke={PinStrokeIcon} solid={PinSolidIcon} />}
                  label={entry.pinned ? m.history.unpin : m.history.pin}
                  size="small"
                  active={entry.pinned === true}
                  aria-pressed={entry.pinned === true}
                  onClick={() => onTogglePin(entry.id)}
                />
              </TooltipTrigger>
            )}
          </div>
          <TooltipTrigger label={formatFullTimestamp(entry.timestamp, intl)}>
            <span className={styles.timestamp}>{formatRelativeTime(entry.timestamp, undefined, historyLocale)}</span>
          </TooltipTrigger>
        </div>
      </div>
    </li>
  );
}

export function PanelHistory({
  entries,
  hasCloseButton = true,
  canAnimate,
  onClose,
  onClearHistory,
  onUseValue,
  onTogglePin,
  onOverflowSettled,
}: PanelHistoryProps) {
  const { m, intl, plural } = useI18n();
  const [now, setNow] = useState(() => Date.now());
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<HistoryFilter>("all");
  const copiedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const swapRef = useRef<HTMLDivElement>(null);
  const [renderEntries, setRenderEntries] = useState<HistoryEntry[]>(entries);
  const isFirstRenderRef = useRef(true);
  const isEmpty = entries.length === 0;
  const isFiltering = query.trim() !== "" || filter !== "all";
  const previousIsEmptyRef = useRef(isEmpty);

  useEffect(() => {
    if (entries.length === 0) return;
    const interval = setInterval(() => setNow(Date.now()), RELATIVE_TIME_REFRESH_MS);
    return () => clearInterval(interval);
  }, [entries.length]);

  // "/" focuses the search, like on most sites with a search field.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "/" || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target as HTMLElement | null;
      if (target && (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)) return;
      const input = searchRef.current;
      if (!input || !input.isConnected || input.offsetParent === null) return;
      // In the bottom sheet the search lives inside the open dialog; on desktop no dialog may be open.
      const openDialog = document.querySelector("dialog[open]");
      if (openDialog && !openDialog.contains(input)) return;
      event.preventDefault();
      event.stopImmediatePropagation();
      input.focus();
    };
    window.addEventListener("keydown", handleKeyDown, { capture: true });
    return () => window.removeEventListener("keydown", handleKeyDown, { capture: true });
  }, []);

  useLayoutEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      setRenderEntries(entries.slice(0, HISTORY_LIMIT));
      return;
    }

    const overflowId = findOverflowEntryId(entries);

    if (!canAnimate || isFiltering) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- renderEntries trails entries so the Flip enter/overflow animation can measure the old list first.
      setRenderEntries(overflowId ? entries.filter((entry) => entry.id !== overflowId) : entries);
      if (overflowId) onOverflowSettled();
      return;
    }

    const listNode = listRef.current;
    if (!listNode) {
      setRenderEntries(entries);
      if (overflowId) onOverflowSettled();
      return;
    }

    const state = Flip.getState(listNode.querySelectorAll("li[data-entry-id]"));
    setRenderEntries(entries);

    requestAnimationFrame(() => {
      const targets = listRef.current?.querySelectorAll("li[data-entry-id]");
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

      if (overflowId) {
        const excessNode = listRef.current?.querySelector(`li[data-entry-id="${overflowId}"]`);
        if (excessNode) {
          gsap.to(excessNode, {
            opacity: 0,
            duration: MOTION_DURATION,
            ease: "none",
            onComplete: onOverflowSettled,
          });
        } else {
          onOverflowSettled();
        }
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps -- filter changes swap the list instantly; only new entries animate.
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

  const visibleEntries = isFiltering ? filterHistory(renderEntries, query, filter) : renderEntries;
  const historyLocale = { intl, today: m.common.today, yesterday: m.common.yesterday, justNow: m.history.justNow };
  const dayLabels = visibleEntries.map((entry) => getHistoryDayLabel(entry.timestamp, now, historyLocale));

  return (
    <section className={styles.panelHistory} aria-labelledby="history-title">
      <div className={styles.header}>
        <div className={styles.titleGroup}>
          <h2 id="history-title" className={styles.title}>{m.history.title}</h2>
          {!isEmpty && (
            <span className={styles.count} aria-label={plural(m.history.entries, entries.length)}>
              {Math.min(entries.length, HISTORY_LIMIT)}
            </span>
          )}
        </div>
        <div className={styles.headerActions}>
          <TooltipTrigger label={isEmpty ? m.history.nothingToDelete : m.history.deleteAll}>
            <ButtonIcon icon={<StateIcon stroke={TrashStrokeIcon} solid={TrashSolidIcon} />} label={m.history.clear} size="small" disabled={isEmpty} onClick={onClearHistory} />
          </TooltipTrigger>
          {hasCloseButton && (
            <TooltipTrigger label={m.history.closeHistory}>
              <ButtonIcon icon={<StateIcon stroke={CancelStrokeIcon} solid={CancelSolidIcon} />} label={m.history.closeHistory} size="small" onClick={onClose} />
            </TooltipTrigger>
          )}
        </div>
      </div>
      {!isEmpty && (
        <div className={styles.tools}>
          <label className={styles.search}>
            <MagnifyingStrokeIcon className={styles.searchIcon} aria-hidden="true" />
            <span className="visually-hidden">{m.history.search}</span>
            <input
              ref={searchRef}
              type="search"
              className={styles.searchInput}
              placeholder={m.history.searchPlaceholder}
              value={query}
              autoComplete="off"
              enterKeyHint="search"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Escape" && query) {
                  event.preventDefault();
                  event.stopPropagation();
                  setQuery("");
                }
              }}
            />
            {!query && <kbd className={styles.searchKbd} aria-hidden="true">/</kbd>}
          </label>
          <div className={styles.filters} role="group" aria-label={m.history.filter}>
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                className={`${styles.chip} pressable`}
                aria-pressed={filter === item}
                onClick={() => setFilter(item)}
              >
                {m.history[item]}
              </button>
            ))}
          </div>
        </div>
      )}
      <div className={styles.contentWrapper}>
        {isEmpty ? (
          <div ref={swapRef} className={styles.emptyState}>
            <MathStrokeIcon className={styles.emptyIcon} aria-hidden="true" />
            <div className={styles.emptyInfo}>
              <p className={styles.emptyTitle}>{m.history.emptyTitle}</p>
              <p className={styles.emptyCaption}>{m.history.emptyCaption}</p>
            </div>
          </div>
        ) : (
          <div ref={swapRef} className={styles.content}>
            <div className={styles.contentScroll}>
              {visibleEntries.length === 0 ? (
                <div className={styles.noMatches} role="status">
                  <p className={styles.emptyTitle}>{filter === "pinned" && !query ? m.history.noPinned : m.history.noMatches}</p>
                  <p className={styles.emptyCaption}>
                    {filter === "pinned" && !query
                      ? m.history.pinHint
                      : m.history.noMatchesHint}
                  </p>
                  <button
                    type="button"
                    className={`${styles.chip} pressable`}
                    onClick={() => {
                      setQuery("");
                      setFilter("all");
                    }}
                  >
                    {m.history.showAll}
                  </button>
                </div>
              ) : (
                <ul ref={listRef} className={styles.list}>
                  {visibleEntries.map((entry, index) => {
                    const dayLabel = dayLabels[index];
                    const showDayLabel = index === 0 || dayLabel !== dayLabels[index - 1];
                    return (
                      <HistoryEntryRow
                        key={entry.id}
                        entry={entry}
                        dayLabel={showDayLabel ? dayLabel : null}
                        isCopied={copiedId === entry.id}
                        onUseValue={onUseValue}
                        onCopy={handleCopy}
                        onTogglePin={onTogglePin}
                      />
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
