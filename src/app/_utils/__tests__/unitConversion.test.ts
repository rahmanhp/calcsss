import { describe, expect, it } from "vitest";
import { convertUnit, getUnit, getUnitCategory, roundForDisplay, UNIT_CATEGORIES } from "@/app/_utils/unitConversion";

function convert(categoryId: Parameters<typeof getUnitCategory>[0], value: number, from: string, to: string) {
  const category = getUnitCategory(categoryId);
  return convertUnit(value, getUnit(category, from), getUnit(category, to));
}

describe("convertUnit", () => {
  it("converts length", () => {
    expect(roundForDisplay(convert("length", 1, "km", "mi"), 6)).toBe("0.621371");
    expect(convert("length", 1, "mi", "km")).toBeCloseTo(1.609344, 9);
    expect(convert("length", 1, "in", "cm")).toBeCloseTo(2.54, 9);
  });

  it("converts weight", () => {
    expect(roundForDisplay(convert("weight", 1, "kg", "lb"), 7)).toBe("2.204623");
  });

  it("converts temperature with offsets, including negatives", () => {
    expect(convert("temperature", 0, "c", "f")).toBeCloseTo(32, 9);
    expect(convert("temperature", 100, "c", "f")).toBeCloseTo(212, 9);
    expect(convert("temperature", -40, "c", "f")).toBeCloseTo(-40, 9);
    expect(convert("temperature", 37, "c", "f")).toBeCloseTo(98.6, 9);
    expect(convert("temperature", 0, "c", "k")).toBeCloseTo(273.15, 9);
    expect(convert("temperature", 212, "f", "k")).toBeCloseTo(373.15, 9);
  });

  it("converts data in decimal and binary units", () => {
    expect(convert("data", 1, "gb", "mb")).toBe(1000);
    expect(convert("data", 1, "mib", "kib")).toBe(1024);
    expect(convert("data", 1, "b", "bit")).toBe(8);
  });

  it("returns the same value for the same unit", () => {
    expect(convert("speed", 42, "kmh", "kmh")).toBe(42);
  });

  it("only allows negative values for temperature", () => {
    expect(UNIT_CATEGORIES.filter((category) => category.allowsNegative).map((category) => category.id)).toEqual(["temperature"]);
  });

  it("has defaults that exist in each category", () => {
    for (const category of UNIT_CATEGORIES) {
      expect(category.units.some((unit) => unit.id === category.defaultFrom)).toBe(true);
      expect(category.units.some((unit) => unit.id === category.defaultTo)).toBe(true);
    }
  });
});

describe("roundForDisplay", () => {
  it("removes floating-point noise", () => {
    expect(roundForDisplay(0.1 + 0.2)).toBe("0.3");
  });

  it("uses exponents for very large and very small values", () => {
    expect(roundForDisplay(1e20)).toBe("1e+20");
    expect(roundForDisplay(1.5e-12)).toBe("1.5e-12");
  });

  it("handles zero and non-finite values", () => {
    expect(roundForDisplay(0)).toBe("0");
    expect(roundForDisplay(Infinity)).toBe("—");
  });
});
