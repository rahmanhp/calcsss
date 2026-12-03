"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDownIcon, ChevronDownSolidIcon, ChevronLeftIcon, ChevronLeftSolidIcon, ChevronRightIcon, ChevronRightSolidIcon } from "lite-icons-react";
import {
  addToDate,
  daysInMonth,
  formatFullDate,
  formatLongDate,
  formatMonthShort,
  formatMonthYear,
  getCalendarDays,
  parseIsoDate,
  shiftDays,
  toIsoDate,
  todayIsoDate,
  weekdayIndex,
} from "@/app/_utils/dateCalculation";
import styles from "./DatePicker.module.css";
import { StateIcon } from "@/app/_components/icon";

const WEEKDAY_LABELS = [
  { short: "Mo", long: "Monday" },
  { short: "Tu", long: "Tuesday" },
  { short: "We", long: "Wednesday" },
  { short: "Th", long: "Thursday" },
  { short: "Fr", long: "Friday" },
  { short: "Sa", long: "Saturday" },
  { short: "Su", long: "Sunday" },
];
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);
const MONTH_COLUMNS = 3;

type CalendarView = "days" | "months";

export interface DatePickerProps {
  /** Selected date, YYYY-MM-DD. */
  value: string;
  onSelect: (isoDate: string) => void;
  /** "sheet" stretches the day cells to fill the bottom sheet's width. */
  layout?: "popover" | "sheet";
  /** Moves focus to the selected day when the picker opens. */
  autoFocus?: boolean;
}

function monthOf(isoDate: string) {
  const parts = parseIsoDate(isoDate) ?? parseIsoDate(todayIsoDate())!;
  return { year: parts.year, month: parts.month };
}

/** Same day of the month in another month, clamped to shorter months. */
function dayInMonth(isoDate: string, year: number, month: number): string {
  const day = parseIsoDate(isoDate)?.day ?? 1;
  return toIsoDate({ year, month, day: Math.min(day, daysInMonth(year, month)) });
}

export function DatePicker({ value, onSelect, layout = "popover", autoFocus = false }: DatePickerProps) {
  const today = todayIsoDate();
  const [view, setView] = useState<CalendarView>("days");
  const [shown, setShown] = useState(() => monthOf(value));
  const [focusedDate, setFocusedDate] = useState(() => (parseIsoDate(value) ? value : today));
  const [focusedMonth, setFocusedMonth] = useState(() => monthOf(value).month);
  const daysGridRef = useRef<HTMLDivElement>(null);
  const monthsGridRef = useRef<HTMLDivElement>(null);
  // Set before a state change that should move DOM focus into the grid (keyboard
  // navigation, a view switch, opening); the month arrows leave focus where it is.
  const shouldMoveFocusRef = useRef(autoFocus);

  useEffect(() => {
    if (!shouldMoveFocusRef.current) return;
    shouldMoveFocusRef.current = false;
    const grid = view === "days" ? daysGridRef.current : monthsGridRef.current;
    grid?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus({ preventScroll: true });
  }, [view, focusedDate, focusedMonth, shown]);

  // A parent modal <dialog> runs showModal() after this mounts and moves focus to its first
  // button; claim focus again on the next frame so the selected day keeps it.
  useEffect(() => {
    if (!autoFocus) return;
    const frame = requestAnimationFrame(() => {
      daysGridRef.current?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [autoFocus]);

  const days = getCalendarDays(shown.year, shown.month);
  const selectedMonth = monthOf(value);
  const todayMonth = monthOf(today);
  // The roving tab stop must sit on a rendered day; fall back to the 1st of the shown month.
  const tabStopDate = days.some((day) => day.iso === focusedDate && !day.isOutside)
    ? focusedDate
    : toIsoDate({ year: shown.year, month: shown.month, day: 1 });

  const focusDate = (isoDate: string | null) => {
    if (!isoDate) return;
    shouldMoveFocusRef.current = true;
    setFocusedDate(isoDate);
    setShown(monthOf(isoDate));
  };

  const showMonth = (offset: number) => {
    const next = monthOf(addToDate(toIsoDate({ ...shown, day: 1 }), { years: 0, months: offset, days: 0 }) ?? today);
    setShown(next);
    setFocusedDate(dayInMonth(focusedDate, next.year, next.month));
  };

  const showYear = (offset: number) => setShown((current) => ({ ...current, year: current.year + offset }));

  // Switching views moves focus into the new grid so the arrow keys keep working.
  const openMonths = () => {
    shouldMoveFocusRef.current = true;
    setFocusedMonth(shown.month);
    setView("months");
  };

  const openDays = (month: number) => {
    shouldMoveFocusRef.current = true;
    setShown((current) => ({ ...current, month }));
    setFocusedDate(dayInMonth(focusedDate, shown.year, month));
    setView("days");
  };

  const handleDaysKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = (days: number) => shiftDays(tabStopDate, days);
    const months = (count: number) => addToDate(tabStopDate, { years: 0, months: count, days: 0 });
    const keyMap: Record<string, () => string | null> = {
      ArrowLeft: () => step(-1),
      ArrowRight: () => step(1),
      ArrowUp: () => step(-7),
      ArrowDown: () => step(7),
      Home: () => step(-weekdayIndex(tabStopDate)),
      End: () => step(6 - weekdayIndex(tabStopDate)),
      PageUp: () => (event.shiftKey ? months(-12) : months(-1)),
      PageDown: () => (event.shiftKey ? months(12) : months(1)),
    };
    const move = keyMap[event.key];
    if (!move) return;
    event.preventDefault();
    focusDate(move());
  };

  const handleMonthsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -MONTH_COLUMNS,
      ArrowDown: MONTH_COLUMNS,
    };
    let next = focusedMonth;
    if (event.key in offsets) next = focusedMonth + offsets[event.key];
    else if (event.key === "Home") next = 1;
    else if (event.key === "End") next = 12;
    else if (event.key === "PageUp" || event.key === "PageDown") {
      event.preventDefault();
      showYear(event.key === "PageUp" ? -1 : 1);
      return;
    } else return;
    event.preventDefault();
    if (next < 1 || next > 12) {
      showYear(next < 1 ? -1 : 1);
      next = next < 1 ? next + 12 : next - 12;
    }
    shouldMoveFocusRef.current = true;
    setFocusedMonth(next);
  };

  const isDaysView = view === "days";
  const unit = isDaysView ? "month" : "year";

  return (
    <div className={styles.datePicker} data-layout={layout} data-view={view}>
      <div className={styles.header}>
        <button
          type="button"
          className={`${styles.titleButton} pressable`}
          data-hit-area
          aria-label={isDaysView ? `${formatMonthYear(shown.year, shown.month)}, choose a month` : `${shown.year}, back to days`}
          onClick={() => (isDaysView ? openMonths() : openDays(shown.month))}
        >
          <span aria-live="polite">{isDaysView ? formatMonthYear(shown.year, shown.month) : shown.year}</span>
          <StateIcon stroke={ChevronDownIcon} solid={ChevronDownSolidIcon} className={styles.titleIcon} />
        </button>
        <div className={styles.nav}>
          <button
            type="button"
            className={`${styles.navButton} pressable`}
            data-hit-area
            aria-label={`Previous ${unit}`}
            onClick={() => (isDaysView ? showMonth(-1) : showYear(-1))}
          >
            <StateIcon stroke={ChevronLeftIcon} solid={ChevronLeftSolidIcon} />
          </button>
          <button
            type="button"
            className={`${styles.navButton} pressable`}
            data-hit-area
            aria-label={`Next ${unit}`}
            onClick={() => (isDaysView ? showMonth(1) : showYear(1))}
          >
            <StateIcon stroke={ChevronRightIcon} solid={ChevronRightSolidIcon} />
          </button>
        </div>
      </div>

      {isDaysView ? (
        <div
          ref={daysGridRef}
          className={styles.daysGrid}
          role="grid"
          aria-label={formatMonthYear(shown.year, shown.month)}
          onKeyDown={handleDaysKeyDown}
        >
          <div className={styles.week} role="row">
            {WEEKDAY_LABELS.map((weekday) => (
              <span key={weekday.short} className={styles.weekday} role="columnheader" aria-label={weekday.long}>
                {weekday.short}
              </span>
            ))}
          </div>
          {Array.from({ length: 6 }, (_, weekIndex) => (
            <div key={weekIndex} className={styles.week} role="row">
              {days.slice(weekIndex * 7, weekIndex * 7 + 7).map((day) => {
                const isSelected = day.iso === value;
                return (
                  <button
                    key={day.iso}
                    type="button"
                    role="gridcell"
                    className={`${styles.day} pressable`}
                    tabIndex={day.iso === tabStopDate ? 0 : -1}
                    aria-selected={isSelected}
                    aria-current={day.iso === today ? "date" : undefined}
                    aria-label={formatFullDate(day.iso)}
                    data-outside={day.isOutside}
                    data-today={day.iso === today}
                    data-iso={day.iso}
                    onClick={() => onSelect(day.iso)}
                    onFocus={() => setFocusedDate(day.iso)}
                  >
                    {day.day}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      ) : (
        <div
          ref={monthsGridRef}
          className={styles.monthsGrid}
          role="grid"
          aria-label={String(shown.year)}
          onKeyDown={handleMonthsKeyDown}
        >
          {Array.from({ length: 12 / MONTH_COLUMNS }, (_, rowIndex) => (
            <div key={rowIndex} className={styles.monthRow} role="row">
              {MONTHS.slice(rowIndex * MONTH_COLUMNS, rowIndex * MONTH_COLUMNS + MONTH_COLUMNS).map((month) => (
                <button
                  key={month}
                  type="button"
                  role="gridcell"
                  className={`${styles.month} pressable`}
                  tabIndex={month === focusedMonth ? 0 : -1}
                  aria-selected={shown.year === selectedMonth.year && month === selectedMonth.month}
                  aria-current={shown.year === todayMonth.year && month === todayMonth.month ? "date" : undefined}
                  aria-label={formatMonthYear(shown.year, month)}
                  data-current={shown.year === todayMonth.year && month === todayMonth.month}
                  onClick={() => openDays(month)}
                  onFocus={() => setFocusedMonth(month)}
                >
                  {formatMonthShort(month)}
                </button>
              ))}
            </div>
          ))}
        </div>
      )}

      <div className={styles.footer}>
        <button
          type="button"
          className={`${styles.todayButton} pressable`}
          aria-label={`Today, ${formatFullDate(today)}`}
          onClick={() => onSelect(today)}
        >
          Today
        </button>
        <span className={styles.hint}>{isDaysView ? formatLongDate(today) : "Pick a month"}</span>
      </div>
    </div>
  );
}
