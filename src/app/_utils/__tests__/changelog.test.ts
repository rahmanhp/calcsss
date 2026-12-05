import { describe, expect, it } from "vitest";
import {
  daysSinceRelease,
  formatReleasedAgo,
  formatShortDate,
  getCategoryTone,
  getReleaseDate,
  parseChangelog,
} from "@/app/_utils/changelog";

describe("release date helpers", () => {
  const now = new Date(2026, 11, 2, 18, 0);

  it("formats the short badge date", () => {
    expect(formatShortDate("2026-12-02")).toBe("2 Dec 2026");
  });

  it("describes the release relative to today", () => {
    expect(formatReleasedAgo("2026-12-02", now)).toBe("Released today");
    expect(formatReleasedAgo("2026-12-01", now)).toBe("Released yesterday");
    expect(formatReleasedAgo("2026-11-29", now)).toBe("Released 3 days ago");
    expect(daysSinceRelease("2026-12-05", now)).toBe(0);
  });

  it("keeps the ISO date when parsing the changelog", () => {
    const [entry] = parseChangelog("## [2.0.0](https://example.com) (2026-12-02)\n\n### Features\n\n* New look\n");
    expect(entry).toMatchObject({ version: "2.0.0", isoDate: "2026-12-02", date: "2 December 2026" });
  });

  it("maps changelog sections to short labels", () => {
    expect(getCategoryTone("Features")).toEqual({ label: "New", tone: "new" });
    expect(getCategoryTone("Bug fixes")).toEqual({ label: "Fixed", tone: "fixed" });
    expect(getCategoryTone("Improvements")).toEqual({ label: "Changed", tone: "changed" });
    expect(getCategoryTone("Under the hood")).toEqual({ label: "Under the hood", tone: "changed" });
  });
});

describe("getReleaseDate", () => {
  const entries = parseChangelog(
    ["## [2.2.1](https://x) (2026-12-05)", "### Bug Fixes", "* a", "## [2.2.0](https://x) (2026-12-04)", "### Features", "* b"].join("\n")
  );

  it("returns the date of the given version", () => {
    expect(getReleaseDate(entries, "2.2.0")).toBe("2026-12-04");
    expect(getReleaseDate(entries, "2.2.1")).toBe("2026-12-05");
  });

  it("returns null for a version without an entry, rather than another release's date", () => {
    expect(getReleaseDate(entries, "9.9.9")).toBeNull();
  });
});
