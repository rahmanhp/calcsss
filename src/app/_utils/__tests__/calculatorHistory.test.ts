// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import {
  clearHistory,
  filterHistory,
  findOverflowEntryId,
  getHistoryDayLabel,
  HISTORY_LIMIT,
  loadHistory,
  saveHistoryEntry,
  toggleHistoryPin,
  trimHistory,
  type HistoryEntry,
} from "@/app/_utils/calculatorHistory";

function buildEntries(count: number, pinnedIndexes: number[] = []): HistoryEntry[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `entry-${index}`,
    expression: `${index}+1`,
    result: `${index + 1}`,
    timestamp: Date.now() - index * 1000,
    pinned: pinnedIndexes.includes(index) || undefined,
  }));
}

afterEach(() => {
  localStorage.clear();
});

describe("history cap with pins", () => {
  it("trims the oldest unpinned entries first", () => {
    const entries = buildEntries(HISTORY_LIMIT + 2, [HISTORY_LIMIT + 1]);
    const trimmed = trimHistory(entries);
    expect(trimmed).toHaveLength(HISTORY_LIMIT);
    expect(trimmed.some((entry) => entry.id === `entry-${HISTORY_LIMIT + 1}`)).toBe(true);
    expect(trimmed.some((entry) => entry.id === `entry-${HISTORY_LIMIT}`)).toBe(false);
  });

  it("names the entry the cap would remove", () => {
    expect(findOverflowEntryId(buildEntries(HISTORY_LIMIT))).toBeNull();
    expect(findOverflowEntryId(buildEntries(HISTORY_LIMIT + 1, [HISTORY_LIMIT]))).toBe(`entry-${HISTORY_LIMIT - 1}`);
  });

  it("keeps a pinned entry through many new calculations", () => {
    saveHistoryEntry({ expression: "1+1", result: "2" });
    const [first] = loadHistory();
    toggleHistoryPin(first.id);
    for (let index = 0; index < HISTORY_LIMIT + 5; index++) {
      saveHistoryEntry({ expression: `${index}+0`, result: `${index}` });
    }
    const stored = loadHistory();
    expect(stored).toHaveLength(HISTORY_LIMIT);
    expect(stored.find((entry) => entry.id === first.id)?.pinned).toBe(true);
  });

  it("returns one extra entry for the overflow animation but stores the trimmed list", () => {
    localStorage.setItem("calcsss-history", JSON.stringify(buildEntries(HISTORY_LIMIT)));
    expect(saveHistoryEntry({ expression: "2+2", result: "4" })).toHaveLength(HISTORY_LIMIT + 1);
    expect(loadHistory()).toHaveLength(HISTORY_LIMIT);
  });

  it("can keep pinned entries when clearing", () => {
    localStorage.setItem("calcsss-history", JSON.stringify(buildEntries(3, [1])));
    expect(clearHistory(false).map((entry) => entry.id)).toEqual(["entry-1"]);
    expect(clearHistory()).toEqual([]);
  });
});

describe("filterHistory", () => {
  const now = new Date(2026, 11, 2, 12, 0).getTime();
  const entries: HistoryEntry[] = [
    { id: "a", expression: "1250×4", result: "5000", timestamp: now - 60_000, pinned: true },
    { id: "b", expression: "12+8", result: "20", timestamp: now - 26 * 3_600_000 },
  ];

  it("matches expressions and results, ignoring thousands separators", () => {
    expect(filterHistory(entries, "1,250", "all", now).map((entry) => entry.id)).toEqual(["a"]);
    expect(filterHistory(entries, "20", "all", now).map((entry) => entry.id)).toEqual(["b"]);
  });

  it("filters pinned and today's entries", () => {
    expect(filterHistory(entries, "", "pinned", now).map((entry) => entry.id)).toEqual(["a"]);
    expect(filterHistory(entries, "", "today", now).map((entry) => entry.id)).toEqual(["a"]);
  });

  it("labels days", () => {
    expect(getHistoryDayLabel(entries[0].timestamp, now)).toBe("Today");
    expect(getHistoryDayLabel(entries[1].timestamp, now)).toBe("Yesterday");
    expect(getHistoryDayLabel(new Date(2026, 10, 28).getTime(), now)).toBe("28 Nov 2026");
  });
});
