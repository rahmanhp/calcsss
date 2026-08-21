export interface ChangelogEntry {
  version: string;
  date: string;
  changes: string[];
}

const VERSION_HEADER_REGEX = /^### \[(\d+\.\d+\.\d+)\]\([^)]*\)\s*\((.+)\)$/;
const COMMIT_LINK_SUFFIX_REGEX = /^\*\s+(.+?)\s*\(\[[0-9a-f]{6,40}\]\(https?:\/\/[^)]+\)\)$/;
const PLAIN_BULLET_REGEX = /^\*\s+(.+)$/;

function extractChangeText(line: string): string | null {
  const withCommitLink = line.match(COMMIT_LINK_SUFFIX_REGEX);
  if (withCommitLink) return withCommitLink[1];

  const plain = line.match(PLAIN_BULLET_REGEX);
  return plain ? plain[1] : null;
}

export function parseChangelog(raw: string): ChangelogEntry[] {
  const lines = raw.split(/\r?\n/);
  const entries: ChangelogEntry[] = [];
  let current: ChangelogEntry | null = null;

  for (const line of lines) {
    const versionMatch = line.match(VERSION_HEADER_REGEX);
    if (versionMatch) {
      if (current) entries.push(current);
      current = { version: versionMatch[1], date: versionMatch[2], changes: [] };
      continue;
    }

    if (!current) continue;

    const change = extractChangeText(line);
    if (change) current.changes.push(change);
  }

  if (current) entries.push(current);

  return entries;
}

export function hasMinorOrMajorUpdate(currentVersion: string, lastSeenVersion: string | null): boolean {
  if (!lastSeenVersion) return false;

  const [curMajor, curMinor] = currentVersion.split(".").map(Number);
  const [seenMajor, seenMinor] = lastSeenVersion.split(".").map(Number);

  if (curMajor !== seenMajor) return curMajor > seenMajor;
  return curMinor > seenMinor;
}
