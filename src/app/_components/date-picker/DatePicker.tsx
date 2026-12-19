"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { ChevronDownStrokeIcon, ChevronDownSolidIcon, ChevronLeftStrokeIcon, ChevronLeftSolidIcon, ChevronRightStrokeIcon, ChevronRightSolidIcon } from "@liteds/icons-react";
import {
  addToDate,
  daysInMonth,
  formatFullDate,
  formatLongDate,
  formatMonthShort,
  formatMonthYear,
  getCalendarDays,
  getWeekdayLabels,
  parseIsoDate,
  shiftDays,
  toIsoDate,
  todayIsoDate,
  weekdayIndex,
} from "@/app/_utils/dateCalculation";
import styles from "./DatePicker.module.css";
import { StateIcon } from "@/app/_components/icon";
import { useI18n } from "@/app/_i18n";
const MONTHS = Array.from({ length: 12 }, (_, index) => index + 1);
const MONTH_COLUMNS = 3;
/** The year list shows 12 years (4 rows of 3), starting on a multiple of 12. */
const YEARS_PER_PAGE = 12;
const MIN_YEAR = 1;
const MAX_YEAR = 9999;

type CalendarView = "days" | "months" | "years";

function yearPageStart(year: number) {
  return Math.floor(year / YEARS_PER_PAGE) * YEARS_PER_PAGE;
}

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
  const { m, intl, format } = useI18n();
  const today = todayIsoDate();
  const weekdayLabels = getWeekdayLabels(intl);
  const [view, setView] = useState<CalendarView>("days");
  const [shown, setShown] = useState(() => monthOf(value));
  const [focusedDate, setFocusedDate] = useState(() => (parseIsoDate(value) ? value : today));
  const [focusedMonth, setFocusedMonth] = useState(() => monthOf(value).month);
  const [focusedYear, setFocusedYear] = useState(() => monthOf(value).year);
  const daysGridRef = useRef<HTMLDivElement>(null);
  const monthsGridRef = useRef<HTMLDivElement>(null);
  const yearsGridRef = useRef<HTMLDivElement>(null);
  // Set before a state change that should move DOM focus into the grid (keyboard
  // navigation, a view switch, opening); the month arrows leave focus where it is.
  const shouldMoveFocusRef = useRef(autoFocus);

  useEffect(() => {
    if (!shouldMoveFocusRef.current) return;
    shouldMoveFocusRef.current = false;
    const grid = { days: daysGridRef, months: monthsGridRef, years: yearsGridRef }[view].current;
    grid?.querySelector<HTMLButtonElement>('button[tabindex="0"]')?.focus({ preventScroll: true });
  }, [view, focusedDate, focusedMonth, focusedYear, shown]);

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

  const clampYear = (year: number) => Math.min(MAX_YEAR, Math.max(MIN_YEAR, year));
  const showYear = (offset: number) => setShown((current) => ({ ...current, year: clampYear(current.year + offset) }));
  const yearStart = yearPageStart(focusedYear);
  const years = Array.from({ length: YEARS_PER_PAGE }, (_, index) => yearStart + index);
  const showYearPage = (offset: number) => setFocusedYear((current) => clampYear(current + offset * YEARS_PER_PAGE));

  // Switching views moves focus into the new grid so the arrow keys keep working.
  const openMonths = () => {
    shouldMoveFocusRef.current = true;
    setFocusedMonth(shown.month);
    setView("months");
  };

  const openYears = () => {
    shouldMoveFocusRef.current = true;
    setFocusedYear(shown.year);
    setView("years");
  };

  // Picking a year goes on to its months, so a date far away takes three taps: year, month, day.
  const openMonthsOfYear = (year: number) => {
    shouldMoveFocusRef.current = true;
    setShown((current) => ({ ...current, year }));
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

  const handleYearsKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const offsets: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -MONTH_COLUMNS,
      ArrowDown: MONTH_COLUMNS,
      PageUp: -YEARS_PER_PAGE,
      PageDown: YEARS_PER_PAGE,
    };
    let next = focusedYear;
    if (event.key in offsets) next = focusedYear + offsets[event.key];
    else if (event.key === "Home") next = yearStart;
    else if (event.key === "End") next = yearStart + YEARS_PER_PAGE - 1;
    else return;
    event.preventDefault();
    shouldMoveFocusRef.current = true;
    setFocusedYear(clampYear(next));
  };

  const isDaysView = view === "days";
  const isYearsView = view === "years";
  const yearRange = `${yearStart}–${yearStart + YEARS_PER_PAGE - 1}`;
  const title = isDaysView ? formatMonthYear(shown.year, shown.month, intl) : isYearsView ? yearRange : String(shown.year);
  const titleLabel = format(isDaysView ? m.picker.chooseMonth : isYearsView ? m.picker.backToDays : m.picker.chooseYear, { title });
  const previousLabel = isDaysView ? m.picker.previousMonth : isYearsView ? m.picker.previousYears : m.picker.previousYear;
  const nextLabel = isDaysView ? m.picker.nextMonth : isYearsView ? m.picker.nextYears : m.picker.nextYear;
  const handleTitle = () => (isDaysView ? openMonths() : isYearsView ? openDays(shown.month) : openYears());
  const handleStep = (direction: -1 | 1) =>
    isDaysView ? showMonth(direction) : isYearsView ? showYearPage(direction) : showYear(direction);

  return (
    <div className={styles.datePicker} data-layout={layout} data-view={view}>
      <div className={styles.header}>
        <button
          type="button"
          className={`${styles.titleButton} pressable`}
          data-hit-area
          aria-label={titleLabel}
          onClick={handleTitle}
        >
          <span aria-live="polite">{title}</span>
          <StateIcon stroke={ChevronDownStrokeIcon} solid={ChevronDownSolidIcon} className={styles.titleIcon} />
        </button>
        <div className={styles.nav}>
          <button
            type="button"
            className={`${styles.navButton} pressable`}
            data-hit-area
            aria-label={previousLabel}
            onClick={() => handleStep(-1)}
          >
            <StateIcon stroke={ChevronLeftStrokeIcon} solid={ChevronLeftSolidIcon} />
          </button>
          <button
            type="button"
            className={`${styles.navButton} pressable`}
            data-hit-area
            aria-label={nextLabel}
            onClick={() => handleStep(1)}
          >
            <StateIcon stroke={ChevronRightStrokeIcon} solid={ChevronRightSolidIcon} />
          </button>
        </div>
      </div>

      {isDaysView ? (
        <div
          ref={daysGridRef}
          className={styles.daysGrid}
          role="grid"
          aria-label={formatMonthYear(shown.year, shown.month, intl)}
          onKeyDown={handleDaysKeyDown}
        >
          <div className={styles.week} role="row">
            {weekdayLabels.map((weekday) => (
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
                    aria-label={formatFullDate(day.iso, intl)}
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
      ) : isYearsView ? (
        <div ref={yearsGridRef} className={styles.monthsGrid} role="grid" aria-label={yearRange} onKeyDown={handleYearsKeyDown}>
          {Array.from({ length: YEARS_PER_PAGE / MONTH_COLUMNS }, (_, rowIndex) => (
            <div key={rowIndex} className={styles.monthRow} role="row">
              {years.slice(rowIndex * MONTH_COLUMNS, rowIndex * MONTH_COLUMNS + MONTH_COLUMNS).map((year) => (
                <button
                  key={year}
                  type="button"
                  role="gridcell"
                  className={`${styles.month} ${styles.year} pressable`}
                  tabIndex={year === focusedYear ? 0 : -1}
                  disabled={year < MIN_YEAR || year > MAX_YEAR}
                  aria-selected={year === selectedMonth.year}
                  aria-current={year === todayMonth.year ? "date" : undefined}
                  data-current={year === todayMonth.year}
                  onClick={() => openMonthsOfYear(year)}
                  onFocus={() => setFocusedYear(year)}
                >
                  {year}
                </button>
              ))}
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
                  aria-label={formatMonthYear(shown.year, month, intl)}
                  data-current={shown.year === todayMonth.year && month === todayMonth.month}
                  onClick={() => openDays(month)}
                  onFocus={() => setFocusedMonth(month)}
                >
                  {formatMonthShort(month, intl)}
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
          aria-label={format(m.picker.todayLabel, { date: formatFullDate(today, intl) })}
          onClick={() => onSelect(today)}
        >
          {m.common.today}
        </button>
        <span className={styles.hint}>{isDaysView ? formatLongDate(today, intl) : isYearsView ? m.picker.pickYear : m.picker.pickMonth}</span>
      </div>
    </div>
  );
}
