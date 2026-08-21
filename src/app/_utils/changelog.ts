export interface ChangelogCategory {
  name: string;
  changes: string[];
}

export interface ChangelogEntry {
  version: string;
  date: string;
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

export function hasMinorOrMajorUpdate(currentVersion: string, lastSeenVersion: string | null): boolean {
  if (!lastSeenVersion) return false;

  const [curMajor, curMinor] = currentVersion.split(".").map(Number);
  const [seenMajor, seenMinor] = lastSeenVersion.split(".").map(Number);

  if (curMajor !== seenMajor) return curMajor > seenMajor;
  return curMinor > seenMinor;
}
