import { describe, expect, it } from "vitest";
import {
  addToDate,
  daysInMonth,
  diffDates,
  formatDifference,
  formatLongDate,
  formatWeeks,
  parseIsoDate,
  todayIsoDate,
} from "@/app/_utils/dateCalculation";

describe("diffDates", () => {
  it("counts years, months and days like a calendar", () => {
    const diff = diffDates("2026-01-01", "2026-12-02");
    expect(diff).toMatchObject({ years: 0, months: 11, days: 1, totalDays: 335, isNegative: false });
    expect(formatDifference(diff!)).toBe("11 months, 1 day");
    expect(formatWeeks(diff!.totalDays)).toBe("47 weeks 6 days");
  });

  it("borrows days from the month before the end date", () => {
    expect(diffDates("2026-01-31", "2026-03-01")).toMatchObject({ months: 1, days: 1, totalDays: 29 });
  });

  it("works in either order", () => {
    expect(diffDates("2026-12-02", "2026-01-01")).toMatchObject({ months: 11, days: 1, totalDays: 335, isNegative: true });
  });

  it("handles leap years", () => {
    expect(diffDates("2028-02-28", "2028-03-01")?.totalDays).toBe(2);
    expect(diffDates("2000-05-10", "2026-12-02")).toMatchObject({ years: 26, months: 6, days: 22 });
  });

  it("reads the same day as Same day", () => {
    expect(formatDifference(diffDates("2026-12-02", "2026-12-02")!)).toBe("Same day");
  });

  it("rejects invalid dates", () => {
    expect(diffDates("2026-02-30", "2026-03-01")).toBeNull();
    expect(parseIsoDate("2026-13-01")).toBeNull();
  });
});

describe("addToDate", () => {
  it("clamps to the end of a shorter month", () => {
    expect(addToDate("2027-01-31", { years: 0, months: 1, days: 0 })).toBe("2027-02-28");
    expect(addToDate("2028-01-31", { years: 0, months: 1, days: 0 })).toBe("2028-02-29");
    expect(addToDate("2028-02-29", { years: 1, months: 0, days: 0 })).toBe("2029-02-28");
  });

  it("adds and subtracts days across months and years", () => {
    expect(addToDate("2026-12-02", { years: 0, months: 0, days: 90 })).toBe("2027-03-02");
    expect(addToDate("2026-12-02", { years: 0, months: -6, days: 0 })).toBe("2026-06-02");
    expect(addToDate("2026-03-01", { years: 0, months: 0, days: -1 })).toBe("2026-02-28");
  });

  it("matches the examples on the Date calculator page", () => {
    expect(formatLongDate(addToDate("2026-12-02", { years: 0, months: 0, days: 90 })!)).toBe("Tue, 2 Mar 2027");
    expect(formatLongDate(addToDate("2027-01-31", { years: 0, months: 1, days: 0 })!)).toBe("Sun, 28 Feb 2027");
    expect(formatLongDate(addToDate("2028-02-29", { years: 1, months: 0, days: 0 })!)).toBe("Wed, 28 Feb 2029");
    expect(formatLongDate(addToDate("2026-12-02", { years: 0, months: -6, days: 0 })!)).toBe("Tue, 2 Jun 2026");
  });
});

describe("date helpers", () => {
  it("formats a long date with weekday", () => {
    expect(formatLongDate("2026-12-02")).toBe("Wed, 2 Dec 2026");
  });

  it("knows month lengths", () => {
    expect(daysInMonth(2026, 2)).toBe(28);
    expect(daysInMonth(2028, 2)).toBe(29);
    expect(daysInMonth(2026, 12)).toBe(31);
  });

  it("builds today's ISO date in local time", () => {
    expect(todayIsoDate(new Date(2026, 11, 2, 23, 30))).toBe("2026-12-02");
  });
});
