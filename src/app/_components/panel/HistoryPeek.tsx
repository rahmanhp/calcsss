"use client";

import { CaretUpSolidIcon, ClockCounterClockwiseSolidIcon } from "lite-icons-react";
import { formatResultString } from "@/app/_utils/calculatorDisplay";
import type { HistoryEntry } from "@/app/_utils/calculatorHistory";
import styles from "./HistoryPeek.module.css";

interface HistoryPeekProps {
  entries: HistoryEntry[];
  onOpen: () => void;
}

/** Tablet/mobile bar under the calculator: latest result, opens History in a sheet. */
export function HistoryPeek({ entries, onOpen }: HistoryPeekProps) {
  const latest = entries[0];
  return (
    <button type="button" className={`${styles.historyPeek} pressable`} aria-haspopup="dialog" onClick={onOpen}>
      <ClockCounterClockwiseSolidIcon className={styles.icon} aria-hidden="true" />
      <span className={styles.text}>
        <span className={styles.label}>History{entries.length > 0 ? ` · ${entries.length}` : ""}</span>
        <span className={styles.latest}>
          {latest ? `Last: = ${formatResultString(latest.result)}` : "No calculations yet"}
        </span>
      </span>
      <CaretUpSolidIcon className={styles.caret} aria-hidden="true" />
    </button>
  );
}
