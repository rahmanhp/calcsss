/**
 * Calendar math on plain dates (YYYY-MM-DD). Everything works in UTC so daylight-saving
 * changes never shift a day.
 */

const DAY_MS = 86_400_000;
const WEEKDAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface DateParts {
  year: number;
  month: number; // 1-12
  day: number;
}

export interface DateDifference {
  years: number;
  months: number;
  days: number;
  totalDays: number;
  /** True when "to" is before "from"; the parts are always positive. */
  isNegative: boolean;
}

export function parseIsoDate(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const parts = { year: Number(match[1]), month: Number(match[2]), day: Number(match[3]) };
  if (parts.month < 1 || parts.month > 12 || parts.day < 1 || parts.day > daysInMonth(parts.year, parts.month)) {
    return null;
  }
  return parts;
}

export function toIsoDate({ year, month, day }: DateParts): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

export function todayIsoDate(now: Date = new Date()): string {
  return toIsoDate({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() });
}

export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function toUtcMs({ year, month, day }: DateParts): number {
  const date = new Date(Date.UTC(2000, month - 1, day));
  date.setUTCFullYear(year);
  return date.getTime();
}

function compareParts(a: DateParts, b: DateParts): number {
  return toUtcMs(a) - toUtcMs(b);
}

/**
 * Years, months and days between two dates, counted the way people do it on a calendar:
 * whole years first, then whole months, then the remaining days (1 Jan → 2 Dec = 11 months, 1 day).
 */
export function diffDates(fromIso: string, toIso: string): DateDifference | null {
  const fromParts = parseIsoDate(fromIso);
  const toParts = parseIsoDate(toIso);
  if (!fromParts || !toParts) return null;

  const isNegative = compareParts(toParts, fromParts) < 0;
  const start = isNegative ? toParts : fromParts;
  const end = isNegative ? fromParts : toParts;

  // Whole months first (one fewer if the end day hasn't reached the start day), then
  // count the remaining days from that month anchor, clamped to shorter months.
  let totalMonths = (end.year - start.year) * 12 + (end.month - start.month);
  if (end.day < start.day) totalMonths -= 1;
  const anchor = parseIsoDate(addToDate(toIsoDate(start), { years: 0, months: totalMonths, days: 0 }) ?? "");
  const days = anchor ? Math.round((toUtcMs(end) - toUtcMs(anchor)) / DAY_MS) : 0;
  const years = Math.floor(totalMonths / 12);
  const months = totalMonths % 12;

  const totalDays = Math.round((toUtcMs(end) - toUtcMs(start)) / DAY_MS);
  return { years, months, days, totalDays, isNegative };
}

/**
 * Adds (or subtracts, with negative amounts) years, months and days. Years and months are
 * applied first and clamp to the end of a shorter month (31 Jan + 1 month = 28 Feb), then days.
 */
export function addToDate(isoDate: string, amount: { years: number; months: number; days: number }): string | null {
  const parts = parseIsoDate(isoDate);
  if (!parts) return null;

  const totalMonths = parts.year * 12 + (parts.month - 1) + amount.years * 12 + amount.months;
  const year = Math.floor(totalMonths / 12);
  const month = (totalMonths - year * 12) + 1;
  const day = Math.min(parts.day, daysInMonth(year, month));

  const shifted = new Date(toUtcMs({ year, month, day }) + amount.days * DAY_MS);
  return toIsoDate({ year: shifted.getUTCFullYear(), month: shifted.getUTCMonth() + 1, day: shifted.getUTCDate() });
}

/**
 * Locale-aware formatting: English keeps the hand-written formats below; any other `intl` tag
 * ("id-ID", "ja-JP", …) uses the browser's Intl data, so month and weekday names come for free.
 */
function isEnglish(intl?: string): boolean {
  return !intl || intl.startsWith("en");
}

function formatIntl(parts: DateParts, intl: string, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(intl, { ...options, timeZone: "UTC" }).format(new Date(toUtcMs(parts)));
}

/** "Wed, 2 Dec 2026" */
export function formatLongDate(isoDate: string, intl?: string): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return "—";
  if (!isEnglish(intl)) return formatIntl(parts, intl!, { weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const weekday = new Date(toUtcMs(parts)).getUTCDay();
  return `${WEEKDAYS_SHORT[weekday]}, ${parts.day} ${MONTHS_SHORT[parts.month - 1]} ${parts.year}`;
}

function plural(count: number, unit: string): string {
  return `${count.toLocaleString("en-US")} ${unit}${count === 1 ? "" : "s"}`;
}

/** "11 months, 1 day" — zero parts are left out; same day reads "Same day". */
export function formatDifference({ years, months, days }: DateDifference): string {
  const parts = [
    years > 0 ? plural(years, "year") : null,
    months > 0 ? plural(months, "month") : null,
    days > 0 ? plural(days, "day") : null,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "Same day";
}

/** "47 weeks 6 days" */
export function formatWeeks(totalDays: number): string {
  const weeks = Math.floor(totalDays / 7);
  const days = totalDays % 7;
  if (weeks === 0) return plural(days, "day");
  return days === 0 ? plural(weeks, "week") : `${plural(weeks, "week")} ${plural(days, "day")}`;
}

export function formatDayCount(totalDays: number): string {
  return plural(totalDays, "day");
}

const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export interface CalendarDay {
  iso: string;
  day: number;
  /** Falls in the previous or next month. */
  isOutside: boolean;
}

/**
 * The 42 days (6 weeks, Monday first) shown for a month. A fixed six rows keeps the
 * picker the same height whichever month is shown.
 */
export function getCalendarDays(year: number, month: number): CalendarDay[] {
  const firstWeekday = new Date(toUtcMs({ year, month, day: 1 })).getUTCDay();
  const leadingDays = (firstWeekday + 6) % 7;
  const start = toUtcMs({ year, month, day: 1 }) - leadingDays * DAY_MS;
  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(start + index * DAY_MS);
    const cellMonth = date.getUTCMonth() + 1;
    return {
      iso: toIsoDate({ year: date.getUTCFullYear(), month: cellMonth, day: date.getUTCDate() }),
      day: date.getUTCDate(),
      isOutside: cellMonth !== month,
    };
  });
}

/** Moves by whole days (negative goes back). */
export function shiftDays(isoDate: string, days: number): string | null {
  return addToDate(isoDate, { years: 0, months: 0, days });
}

/** Monday = 0 … Sunday = 6 */
export function weekdayIndex(isoDate: string): number {
  const parts = parseIsoDate(isoDate);
  if (!parts) return 0;
  return (new Date(toUtcMs(parts)).getUTCDay() + 6) % 7;
}

/** "December 2026" */
export function formatMonthYear(year: number, month: number, intl?: string): string {
  if (!isEnglish(intl)) return formatIntl({ year, month, day: 1 }, intl!, { month: "long", year: "numeric" });
  return `${MONTHS_LONG[month - 1]} ${year}`;
}

/** "Dec" */
export function formatMonthShort(month: number, intl?: string): string {
  if (!isEnglish(intl)) return formatIntl({ year: 2000, month, day: 1 }, intl!, { month: "short" });
  return MONTHS_SHORT[month - 1];
}

/** "Wednesday, 2 December 2026", for screen readers. */
export function formatFullDate(isoDate: string, intl?: string): string {
  const parts = parseIsoDate(isoDate);
  if (!parts) return "";
  if (!isEnglish(intl)) return formatIntl(parts, intl!, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const weekday = new Date(toUtcMs(parts)).toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
  return `${weekday}, ${parts.day} ${MONTHS_LONG[parts.month - 1]} ${parts.year}`;
}

/** Weekday names, Monday first: short ("Mo" in English, Intl's narrow/short form elsewhere) and long. */
export function getWeekdayLabels(intl?: string): { short: string; long: string }[] {
  return Array.from({ length: 7 }, (_, index) => {
    // 2024-01-01 was a Monday.
    const parts = { year: 2024, month: 1, day: 1 + index };
    if (isEnglish(intl)) {
      const long = formatIntl(parts, "en-US", { weekday: "long" });
      return { short: long.slice(0, 2), long };
    }
    return { short: formatIntl(parts, intl!, { weekday: "short" }), long: formatIntl(parts, intl!, { weekday: "long" }) };
  });
}
