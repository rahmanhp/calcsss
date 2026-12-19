"use client";

import { CaretUpStrokeIcon, CaretUpSolidIcon, ClockCounterClockwiseStrokeIcon, ClockCounterClockwiseSolidIcon } from "@liteds/icons-react";
import { formatResultString } from "@/app/_utils/calculatorDisplay";
import type { HistoryEntry } from "@/app/_utils/calculatorHistory";
import styles from "./HistoryPeek.module.css";
import { StateIcon } from "@/app/_components/icon";
import { useI18n } from "@/app/_i18n";

interface HistoryPeekProps {
  entries: HistoryEntry[];
  onOpen: () => void;
}

/** Tablet/mobile bar under the calculator: latest result, opens History in a sheet. */
export function HistoryPeek({ entries, onOpen }: HistoryPeekProps) {
  const { m, format } = useI18n();
  const latest = entries[0];
  return (
    <button type="button" className={`${styles.historyPeek} pressable`} aria-haspopup="dialog" onClick={onOpen}>
      <StateIcon stroke={ClockCounterClockwiseStrokeIcon} solid={ClockCounterClockwiseSolidIcon} className={styles.icon} />
      <span className={styles.text}>
        <span className={styles.label}>{m.history.title}{entries.length > 0 ? ` · ${entries.length}` : ""}</span>
        <span className={styles.latest}>
          {latest ? format(m.history.peekLast, { result: formatResultString(latest.result) }) : m.history.emptyTitle}
        </span>
      </span>
      <StateIcon stroke={CaretUpStrokeIcon} solid={CaretUpSolidIcon} className={styles.caret} />
    </button>
  );
}
