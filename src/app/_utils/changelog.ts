export interface ChangelogCategory {
  name: string;
  changes: string[];
}

export interface ChangelogEntry {
  version: string;
  /** "29 November 2026" */
  date: string;
  /** "2026-11-29", for <time dateTime> and relative release time. */
  isoDate: string;
  categories: ChangelogCategory[];
}

const VERSION_HEADER_REGEX = /^#{2,3} \[(\d+\.\d+\.\d+)\]\([^)]*\)\s*\((.+)\)$/;
const CATEGORY_HEADER_REGEX = /^### (?:⚠\s*)?(.+)$/;
const COMMIT_LINK_SUFFIX_REGEX = /^\*\s+(.+?)\s*\(\[[0-9a-f]{6,40}\]\(https?:\/\/[^)]+\)\)$/;
const PLAIN_BULLET_REGEX = /^\*\s+(.+)$/;

const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

function formatChangelogDate(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  return `${day} ${MONTH_NAMES[month - 1]} ${year}`;
}

function toSentenceCase(label: string): string {
  return label.charAt(0).toUpperCase() + label.slice(1).toLowerCase();
}

function extractChangeText(line: string): string | null {
  const withCommitLink = line.match(COMMIT_LINK_SUFFIX_REGEX);
  if (withCommitLink) return withCommitLink[1];

  const plain = line.match(PLAIN_BULLET_REGEX);
  return plain ? plain[1] : null;
}

export function parseChangelog(raw: string): ChangelogEntry[] {
  const lines = raw.split(/\r?\n/);
  const entries: ChangelogEntry[] = [];
  let currentEntry: ChangelogEntry | null = null;
  let currentCategory: ChangelogCategory | null = null;

  for (const line of lines) {
    const versionMatch = line.match(VERSION_HEADER_REGEX);
    if (versionMatch) {
      if (currentEntry) entries.push(currentEntry);
      currentEntry = {
        version: versionMatch[1],
        date: formatChangelogDate(versionMatch[2]),
        isoDate: versionMatch[2].trim(),
        categories: [],
      };
      currentCategory = null;
      continue;
    }

    if (!currentEntry) continue;

    const categoryMatch = line.match(CATEGORY_HEADER_REGEX);
    if (categoryMatch) {
      currentCategory = { name: toSentenceCase(categoryMatch[1]), changes: [] };
      currentEntry.categories.push(currentCategory);
      continue;
    }

    if (!currentCategory) continue;

    const change = extractChangeText(line);
    if (change) currentCategory.changes.push(change);
  }

  if (currentEntry) entries.push(currentEntry);

  return entries;
}

/**
 * ISO date ("2026-12-04") of the live release: the changelog entry for `version`, or null if it has none.
 * The release badge and the sitemap's `lastModified` both read this, so they always agree.
 */
export function getReleaseDate(entries: ChangelogEntry[], version: string): string | null {
  return entries.find((entry) => entry.version === version)?.isoDate ?? null;
}

const MONTH_NAMES_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "2026-12-02" → "2 Dec 2026" */
export function formatShortDate(isoDate: string, intl?: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  if (!year || !month || !day) return isoDate;
  if (intl && !intl.startsWith("en")) {
    return new Intl.DateTimeFormat(intl, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
      new Date(Date.UTC(year, month - 1, day))
    );
  }
  return `${day} ${MONTH_NAMES_SHORT[month - 1]} ${year}`;
}

/** Whole calendar days from the release date to `now`, in the visitor's time zone. */
export function daysSinceRelease(isoDate: string, now: Date = new Date()): number {
  const [year, month, day] = isoDate.split("-").map(Number);
  const release = Date.UTC(year, month - 1, day);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.max(0, Math.round((today - release) / 86_400_000));
}

/** "Released today" / "Released yesterday" / "Released 3 days ago" */
export function formatReleasedAgo(isoDate: string, now: Date = new Date()): string {
  const days = daysSinceRelease(isoDate, now);
  if (days === 0) return "Released today";
  if (days === 1) return "Released yesterday";
  return `Released ${days.toLocaleString("en-US")} days ago`;
}

/** Changelog section names ("Features", "Bug fixes", …) as short labels: New, Changed, Fixed. */
export function getCategoryTone(name: string): { label: string; tone: "new" | "changed" | "fixed" } {
  const normalized = name.toLowerCase();
  if (normalized.includes("fix")) return { label: "Fixed", tone: "fixed" };
  if (normalized.includes("feature") || normalized === "new") return { label: "New", tone: "new" };
  if (normalized.includes("improvement") || normalized.includes("change")) return { label: "Changed", tone: "changed" };
  return { label: name, tone: "changed" };
}
