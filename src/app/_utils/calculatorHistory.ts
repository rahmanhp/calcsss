export interface HistoryEntry {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  /** Pinned entries survive the HISTORY_LIMIT trim (since 2.0.0). */
  pinned?: boolean;
}

export type HistoryFilter = "all" | "pinned" | "today";

const HISTORY_STORAGE_KEY = "calcsss-history";
export const HISTORY_LIMIT = 25;

function persistHistory(entries: HistoryEntry[]) {
  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Storage full or blocked: keep the in-memory list for this visit.
  }
}

export function loadHistory(): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

/**
 * The entry the cap would remove: the oldest unpinned one, once the list is over the limit.
 */
export function findOverflowEntryId(entries: HistoryEntry[]): string | null {
  if (entries.length <= HISTORY_LIMIT) return null;
  for (let index = entries.length - 1; index >= 0; index--) {
    if (!entries[index].pinned) return entries[index].id;
  }
  return null;
}

/** Trims to HISTORY_LIMIT, dropping the oldest unpinned entries first. */
export function trimHistory(entries: HistoryEntry[]): HistoryEntry[] {
  let trimmed = entries;
  while (trimmed.length > HISTORY_LIMIT) {
    const overflowId = findOverflowEntryId(trimmed);
    if (!overflowId) break;
    trimmed = trimmed.filter((entry) => entry.id !== overflowId);
  }
  return trimmed;
}

/**
 * Saves a new entry and returns the list including the entry about to be trimmed (if any),
 * so the panel can animate it out before calling trimHistory.
 */
export function saveHistoryEntry(entry: { expression: string; result: string }): HistoryEntry[] {
  const newEntry: HistoryEntry = {
    ...entry,
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: Date.now(),
  };
  const withNewEntry = [newEntry, ...trimHistory(loadHistory())];
  persistHistory(trimHistory(withNewEntry));
  return withNewEntry;
}

export function toggleHistoryPin(id: string): HistoryEntry[] {
  const next = loadHistory().map((entry) => (entry.id === id ? { ...entry, pinned: !entry.pinned } : entry));
  persistHistory(next);
  return next;
}

/** Clears unpinned entries; pinned ones stay unless `includePinned` is set. */
export function clearHistory(includePinned = true): HistoryEntry[] {
  if (typeof window === "undefined") return [];
  if (includePinned) {
    localStorage.removeItem(HISTORY_STORAGE_KEY);
    return [];
  }
  const pinned = loadHistory().filter((entry) => entry.pinned);
  persistHistory(pinned);
  return pinned;
}

function isSameLocalDay(a: number, b: number): boolean {
  const first = new Date(a);
  const second = new Date(b);
  return (
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate()
  );
}

/** Search matches the expression or the result, ignoring spaces, commas and case. */
export function filterHistory(
  entries: HistoryEntry[],
  query: string,
  filter: HistoryFilter,
  now: number = Date.now()
): HistoryEntry[] {
  const normalize = (value: string) => value.toLowerCase().replace(/[\s,]/g, "");
  const needle = normalize(query);
  return entries.filter((entry) => {
    if (filter === "pinned" && !entry.pinned) return false;
    if (filter === "today" && !isSameLocalDay(entry.timestamp, now)) return false;
    if (!needle) return true;
    return normalize(entry.expression).includes(needle) || normalize(entry.result).includes(needle);
  });
}

/** Section label for an entry: "Today", "Yesterday" or a date like "28 Nov 2026". */
export interface HistoryLocale {
  /** BCP 47 tag; English keeps the hand-written formats. */
  intl: string;
  today: string;
  yesterday: string;
  justNow: string;
}

const ENGLISH: HistoryLocale = { intl: "en-US", today: "Today", yesterday: "Yesterday", justNow: "just now" };

export function getHistoryDayLabel(timestamp: number, now: number = Date.now(), locale: HistoryLocale = ENGLISH): string {
  if (isSameLocalDay(timestamp, now)) return locale.today;
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (isSameLocalDay(timestamp, yesterday.getTime())) return locale.yesterday;
  const date = new Date(timestamp);
  if (!locale.intl.startsWith("en")) {
    return new Intl.DateTimeFormat(locale.intl, { day: "numeric", month: "short", year: "numeric" }).format(date);
  }
  return `${date.getDate()} ${MONTH_NAMES_FULL[date.getMonth()].slice(0, 3)} ${date.getFullYear()}`;
}

export function formatRelativeTime(timestamp: number, now: number = Date.now(), locale: HistoryLocale = ENGLISH): string {
  const diffSeconds = Math.max(0, Math.floor((now - timestamp) / 1000));

  if (diffSeconds < 10) return locale.justNow;
  if (!locale.intl.startsWith("en")) return formatRelativeIntl(diffSeconds, locale.intl);
  if (diffSeconds < 60) return `${diffSeconds} seconds ago`;

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes} minute${diffMinutes === 1 ? "" : "s"} ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours} hour${diffHours === 1 ? "" : "s"} ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays} day${diffDays === 1 ? "" : "s"} ago`;

  const diffWeeks = Math.floor(diffDays / 7);
  if (diffWeeks < 5) return `${diffWeeks} week${diffWeeks === 1 ? "" : "s"} ago`;

  const diffMonths = Math.floor(diffDays / 30);
  if (diffMonths < 12) return `${diffMonths} month${diffMonths === 1 ? "" : "s"} ago`;

  const diffYears = Math.floor(diffDays / 365);
  return `${diffYears} year${diffYears === 1 ? "" : "s"} ago`;
}

const MONTH_NAMES_FULL = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

/** Same steps as the English version, worded by Intl.RelativeTimeFormat. */
function formatRelativeIntl(diffSeconds: number, intl: string): string {
  const rtf = new Intl.RelativeTimeFormat(intl, { numeric: "always" });
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);
  if (diffSeconds < 60) return rtf.format(-diffSeconds, "second");
  if (diffMinutes < 60) return rtf.format(-diffMinutes, "minute");
  if (diffHours < 24) return rtf.format(-diffHours, "hour");
  if (diffDays < 7) return rtf.format(-diffDays, "day");
  if (diffDays < 35) return rtf.format(-Math.floor(diffDays / 7), "week");
  if (Math.floor(diffDays / 30) < 12) return rtf.format(-Math.floor(diffDays / 30), "month");
  return rtf.format(-Math.floor(diffDays / 365), "year");
}

export function formatFullTimestamp(timestamp: number, intl?: string): string {
  const date = new Date(timestamp);
  if (intl && !intl.startsWith("en")) {
    return new Intl.DateTimeFormat(intl, { dateStyle: "long", timeStyle: "short" }).format(date);
  }
  const month = MONTH_NAMES_FULL[date.getMonth()];
  const day = date.getDate();
  const year = date.getFullYear();
  let hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  const period = hours >= 12 ? "PM" : "AM";
  hours = hours % 12 || 12;
  return `${month} ${day}, ${year}, ${hours}:${minutes} ${period}`;
}
