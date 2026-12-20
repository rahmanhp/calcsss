"use client";

import { useCallback, useId, useRef, useState } from "react";
import { CalendarStrokeIcon, CalendarSolidIcon, CancelStrokeIcon, CancelSolidIcon, MinusStrokeIcon, MinusSolidIcon, PlusStrokeIcon, PlusSolidIcon } from "@liteds/icons-react";
import { ButtonIcon } from "@/app/_components/button";
import { DatePicker, DatePickerPopover } from "@/app/_components/date-picker";
import { BottomSheet } from "@/app/_components/sheet";
import { useIsNarrowViewport } from "@/app/_hooks/useIsNarrowViewport";
import {
  addToDate,
  diffDates,
  formatFullDate,
  formatLongDate,
  todayIsoDate,
  type DateDifference,
} from "@/app/_utils/dateCalculation";
import styles from "./PanelDate.module.css";
import { StateIcon } from "@/app/_components/icon";
import { useI18n } from "@/app/_i18n";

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
  /** Names the picker dialog ("From date"). */
  pickerLabel: string;
  value: string;
  onChange: (value: string) => void;
}

function DateField({ label, pickerLabel, value, onChange }: DateFieldProps) {
  const { m, intl, format } = useI18n();
  const fieldRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  const isNarrowViewport = useIsNarrowViewport();
  const today = todayIsoDate();
  const closePicker = useCallback(() => setIsPickerOpen(false), []);

  return (
    <div ref={fieldRef} className={styles.dateField} data-active={isPickerOpen}>
      <button
        ref={triggerRef}
        type="button"
        className={styles.dateFieldMain}
        aria-haspopup="dialog"
        aria-expanded={isPickerOpen}
        aria-label={format(m.date.chooseDate, { label, date: formatFullDate(value, intl) })}
        onClick={() => setIsPickerOpen((isOpen) => !isOpen)}
      >
        <span className={styles.fieldLabel}>{label}</span>
        <span className={styles.dateText}>{formatLongDate(value, intl)}</span>
      </button>
      <div className={styles.dateActions}>
        <button
          type="button"
          className={`${styles.todayButton} pressable`}
          disabled={value === today}
          aria-label={format(m.date.setToday, { label, labelLower: label.toLowerCase() })}
          onClick={() => onChange(today)}
        >
          {m.common.today}
        </button>
        {/* Mouse/touch shortcut to the same picker; keyboard users reach it through the field. */}
        <span className={`${styles.pickerButton} pressable`} data-icon-host data-hit-area aria-hidden="true" onClick={() => triggerRef.current?.click()}>
          <StateIcon stroke={CalendarStrokeIcon} solid={CalendarSolidIcon} />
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
                <ButtonIcon icon={<StateIcon stroke={CancelStrokeIcon} solid={CancelSolidIcon} />} label={format(m.date.closePicker, { label: pickerLabel, labelLower: pickerLabel.toLowerCase() })} size="small" onClick={requestClose} />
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
  const { m, format } = useI18n();
  const unit = { unit: label, unitLower: label.toLowerCase() };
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
          aria-label={format(m.date.fewer, unit)}
          disabled={value <= 0}
          onClick={() => onChange(clamp(value - 1))}
        >
          <StateIcon stroke={MinusStrokeIcon} solid={MinusSolidIcon} />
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
          aria-label={format(m.date.more, unit)}
          disabled={value >= max}
          onClick={() => onChange(clamp(value + 1))}
        >
          <StateIcon stroke={PlusStrokeIcon} solid={PlusSolidIcon} />
        </button>
      </div>
    </div>
  );
}

export function PanelDate() {
  const { m, intl, format, plural } = useI18n();
  const dayCount = (count: number) => plural(m.date.day, count);
  // "47 weeks 6 days"
  const weeksText = (totalDays: number) => {
    const weeks = Math.floor(totalDays / 7);
    const rest = totalDays % 7;
    if (weeks === 0) return dayCount(rest);
    return rest === 0 ? plural(m.date.week, weeks) : `${plural(m.date.week, weeks)} ${dayCount(rest)}`;
  };
  // "11 months, 1 day"; zero parts are left out.
  const differenceText = ({ years, months, days }: DateDifference) => {
    const parts = [
      years > 0 ? plural(m.date.year, years) : null,
      months > 0 ? plural(m.date.month, months) : null,
      days > 0 ? dayCount(days) : null,
    ].filter(Boolean);
    return parts.length > 0 ? parts.join(m.date.listSeparator) : m.date.sameDay;
  };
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
        label={m.date.calculation}
        value={tab}
        options={[
          { value: "difference", label: m.date.difference },
          { value: "add", label: m.date.addSubtract },
        ]}
        onChange={setTab}
      />
      {tab === "difference" ? (
        <>
          <DateField label={m.date.from} pickerLabel={m.date.fromDate} value={fromDate} onChange={setFromDate} />
          <DateField label={m.date.to} pickerLabel={m.date.toDate} value={toDate} onChange={setToDate} />
          <output className={styles.resultCard} aria-live="polite">
            <span className={styles.resultLabel}>{difference?.isNegative ? m.date.toBeforeFrom : m.date.difference}</span>
            <span className={styles.resultValue}>{difference ? differenceText(difference) : "—"}</span>
            {difference && (
              <span className={styles.resultCaption}>
                {dayCount(difference.totalDays)} · {weeksText(difference.totalDays)}
              </span>
            )}
          </output>
        </>
      ) : (
        <>
          <DateField label={m.date.startDate} pickerLabel={m.date.startDate} value={startDate} onChange={setStartDate} />
          <SegmentedControl
            label={m.date.direction}
            value={direction}
            options={[
              { value: "add", label: m.date.add },
              { value: "subtract", label: m.date.subtract },
            ]}
            onChange={setDirection}
          />
          <Stepper label={m.date.years} value={years} max={999} onChange={setYears} />
          <Stepper label={m.date.months} value={months} max={9999} onChange={setMonths} />
          <Stepper label={m.date.days} value={days} max={99999} onChange={setDays} />
          <output className={styles.resultCard} aria-live="polite">
            <span className={styles.resultLabel}>{m.date.result}</span>
            <span className={styles.resultValue}>{resultDate ? formatLongDate(resultDate, intl) : "—"}</span>
            {resultDiff && (
              <span className={styles.resultCaption}>
                {format(direction === "add" ? m.date.afterStart : m.date.beforeStart, { days: dayCount(resultDiff.totalDays) })} ·{" "}
                {weeksText(resultDiff.totalDays)}
              </span>
            )}
          </output>
        </>
      )}
    </div>
  );
}
