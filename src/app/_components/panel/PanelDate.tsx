"use client";

import { useCallback, useId, useRef, useState } from "react";
import { CalendarIcon, CalendarSolidIcon, CancelIcon, CancelSolidIcon, MinusIcon, MinusSolidIcon, PlusIcon, PlusSolidIcon } from "lite-icons-react";
import { ButtonIcon } from "@/app/_components/button";
import { DatePicker, DatePickerPopover } from "@/app/_components/date-picker";
import { BottomSheet } from "@/app/_components/sheet";
import { useIsNarrowViewport } from "@/app/_hooks/useIsNarrowViewport";
import {
  addToDate,
  diffDates,
  formatDayCount,
  formatDifference,
  formatFullDate,
  formatLongDate,
  formatWeeks,
  todayIsoDate,
} from "@/app/_utils/dateCalculation";
import styles from "./PanelDate.module.css";
import { StateIcon } from "@/app/_components/icon";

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
  onChange: (value: string) => void;
}

function DateField({ label, value, onChange }: DateFieldProps) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const isNarrowViewport = useIsNarrowViewport();
  const today = todayIsoDate();
  const closePicker = useCallback(() => setIsPickerOpen(false), []);
  const pickerLabel = /date$/i.test(label) ? label : `${label} date`;

  return (
    <div ref={fieldRef} className={styles.dateField} data-active={isPickerOpen}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.dateFieldMain}
        aria-haspopup="dialog"
        aria-expanded={isPickerOpen}
        aria-label={`${label}: ${formatFullDate(value)}. Choose a date`}
        onClick={() => setIsPickerOpen((isOpen) => !isOpen)}
      >
        <span className={styles.fieldLabel}>{label}</span>
        <span className={styles.dateText}>{formatLongDate(value)}</span>
      </button>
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
        {/* Mouse/touch shortcut to the same picker; keyboard users reach it through the field. */}
        <span className={`${styles.pickerButton} pressable`} data-icon-host data-hit-area aria-hidden="true" onClick={() => triggerRef.current?.click()}>
          <StateIcon stroke={CalendarIcon} solid={CalendarSolidIcon} />
        </span>
      </div>
      {isPickerOpen && !isNarrowViewport && (
        <DatePickerPopover
          label={pickerLabel}
          value={value}
          anchorRef={fieldRef}
          returnFocusRef={triggerRef}
          onSelect={onChange}
          onClose={closePicker}
        />
      )}
      {isPickerOpen && isNarrowViewport && (
        <BottomSheet title={pickerLabel} size="auto" onClose={closePicker}>
          {(requestClose) => (
            <div className={styles.sheetPicker}>
              <div className={styles.sheetHeader}>
                <h2 className={styles.sheetTitle}>{label}</h2>
                <ButtonIcon icon={<StateIcon stroke={CancelIcon} solid={CancelSolidIcon} />} label={`Close ${pickerLabel.toLowerCase()}`} size="small" onClick={requestClose} />
              </div>
              <DatePicker
                value={value}
                layout="sheet"
                autoFocus
                onSelect={(isoDate) => {
                  onChange(isoDate);
                  requestClose();
                }}
              />
            </div>
          )}
        </BottomSheet>
      )}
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
          data-hit-area
          aria-label={`Fewer ${label.toLowerCase()}`}
          disabled={value <= 0}
          onClick={() => onChange(clamp(value - 1))}
        >
          <StateIcon stroke={MinusIcon} solid={MinusSolidIcon} />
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
          data-hit-area
          aria-label={`More ${label.toLowerCase()}`}
          disabled={value >= max}
          onClick={() => onChange(clamp(value + 1))}
        >
          <StateIcon stroke={PlusIcon} solid={PlusSolidIcon} />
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
