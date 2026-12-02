"use client";

import { useId, useState } from "react";
import { CalendarIcon, MinusIcon, PlusIcon } from "lite-icons-react";
import {
  addToDate,
  diffDates,
  formatDayCount,
  formatDifference,
  formatLongDate,
  formatWeeks,
  todayIsoDate,
} from "@/app/_utils/dateCalculation";
import styles from "./PanelDate.module.css";

type DateTab = "difference" | "add";
type Direction = "add" | "subtract";

interface SegmentedControlProps<T extends string> {
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}

function SegmentedControl<T extends string>({ label, value, options, onChange }: SegmentedControlProps<T>) {
  return (
    <div className={styles.segmented} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={option.value === value}
          className={`${styles.segment} pressable`}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

interface DateFieldProps {
  label: string;
  value: string;
  isHighlighted?: boolean;
  onChange: (value: string) => void;
}

function DateField({ label, value, isHighlighted = false, onChange }: DateFieldProps) {
  const inputId = useId();
  const today = todayIsoDate();
  return (
    <div className={styles.dateField} data-highlighted={isHighlighted}>
      <label htmlFor={inputId} className={styles.dateFieldMain}>
        <span className={styles.fieldLabel}>{label}</span>
        <span className={styles.dateText}>{formatLongDate(value)}</span>
      </label>
      <div className={styles.dateActions}>
        <button
          type="button"
          className={`${styles.todayButton} pressable`}
          disabled={value === today}
          aria-label={`Set ${label.toLowerCase()} to today`}
          onClick={() => onChange(today)}
        >
          Today
        </button>
        <span className={styles.pickerWrap}>
          <CalendarIcon className={styles.pickerIcon} aria-hidden="true" />
          <input
            id={inputId}
            type="date"
            className={styles.picker}
            value={value}
            aria-label={`${label}: pick a date`}
            onChange={(event) => event.target.value && onChange(event.target.value)}
          />
        </span>
      </div>
    </div>
  );
}

interface StepperProps {
  label: string;
  value: number;
  max: number;
  onChange: (value: number) => void;
}

function Stepper({ label, value, max, onChange }: StepperProps) {
  const inputId = useId();
  const clamp = (next: number) => Math.min(max, Math.max(0, Math.round(next)));
  return (
    <div className={styles.stepper}>
      <label htmlFor={inputId} className={styles.stepperLabel}>{label}</label>
      <div className={styles.stepperControls}>
        <button
          type="button"
          className={`${styles.stepButton} pressable`}
          aria-label={`Fewer ${label.toLowerCase()}`}
          disabled={value <= 0}
          onClick={() => onChange(clamp(value - 1))}
        >
          <MinusIcon />
        </button>
        <input
          id={inputId}
          className={styles.stepperInput}
          type="number"
          inputMode="numeric"
          min={0}
          max={max}
          value={value}
          onChange={(event) => onChange(clamp(Number(event.target.value) || 0))}
          onFocus={(event) => event.target.select()}
        />
        <button
          type="button"
          className={`${styles.stepButton} pressable`}
          aria-label={`More ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(clamp(value + 1))}
        >
          <PlusIcon />
        </button>
      </div>
    </div>
  );
}

export function PanelDate() {
  const [tab, setTab] = useState<DateTab>("difference");
  const [fromDate, setFromDate] = useState(() => {
    const today = todayIsoDate();
    return `${today.slice(0, 4)}-01-01`;
  });
  const [toDate, setToDate] = useState(() => todayIsoDate());
  const [startDate, setStartDate] = useState(() => todayIsoDate());
  const [direction, setDirection] = useState<Direction>("add");
  const [years, setYears] = useState(0);
  const [months, setMonths] = useState(0);
  const [days, setDays] = useState(30);

  const difference = diffDates(fromDate, toDate);
  const sign = direction === "add" ? 1 : -1;
  const resultDate = addToDate(startDate, { years: sign * years, months: sign * months, days: sign * days });
  const resultDiff = resultDate ? diffDates(startDate, resultDate) : null;

  return (
    <div className={styles.panelDate}>
      <SegmentedControl
        label="Date calculation"
        value={tab}
        options={[
          { value: "difference", label: "Difference" },
          { value: "add", label: "Add / Subtract" },
        ]}
        onChange={setTab}
      />
      {tab === "difference" ? (
        <>
          <DateField label="From" value={fromDate} onChange={setFromDate} />
          <DateField label="To" value={toDate} onChange={setToDate} />
          <output className={styles.resultCard} aria-live="polite">
            <span className={styles.resultLabel}>Difference{difference?.isNegative ? " (To is before From)" : ""}</span>
            <span className={styles.resultValue}>{difference ? formatDifference(difference) : "—"}</span>
            {difference && (
              <span className={styles.resultCaption}>
                {formatDayCount(difference.totalDays)} · {formatWeeks(difference.totalDays)}
              </span>
            )}
          </output>
        </>
      ) : (
        <>
          <DateField label="Start date" value={startDate} onChange={setStartDate} />
          <SegmentedControl
            label="Direction"
            value={direction}
            options={[
              { value: "add", label: "Add" },
              { value: "subtract", label: "Subtract" },
            ]}
            onChange={setDirection}
          />
          <Stepper label="Years" value={years} max={999} onChange={setYears} />
          <Stepper label="Months" value={months} max={9999} onChange={setMonths} />
          <Stepper label="Days" value={days} max={99999} onChange={setDays} />
          <output className={styles.resultCard} aria-live="polite">
            <span className={styles.resultLabel}>Result</span>
            <span className={styles.resultValue}>{resultDate ? formatLongDate(resultDate) : "—"}</span>
            {resultDiff && (
              <span className={styles.resultCaption}>
                {formatDayCount(resultDiff.totalDays)} {direction === "add" ? "after" : "before"} start ·{" "}
                {formatWeeks(resultDiff.totalDays)}
              </span>
            )}
          </output>
        </>
      )}
    </div>
  );
}
