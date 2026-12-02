import { describe, expect, it } from "vitest";
import {
  applyNumberInput,
  formatComputedNumber,
  formatNumberInput,
  MAX_INPUT_DIGITS,
  parseNumberInput,
} from "@/app/_utils/numberInput";

function typeKeys(keys: string[], start = "0", allowsNegative = true) {
  return keys.reduce((value, key) => applyNumberInput(value, key, allowsNegative), start);
}

describe("applyNumberInput", () => {
  it("replaces the leading zero with the first digit", () => {
    expect(typeKeys(["1", "2", ".", "5"])).toBe("12.5");
  });

  it("allows only one decimal point", () => {
    expect(typeKeys(["1", ".", ".", "5", "."])).toBe("1.5");
  });

  it("adds 00 but never to a plain zero", () => {
    expect(typeKeys(["00"])).toBe("0");
    expect(typeKeys(["5", "00"])).toBe("500");
  });

  it("deletes the last digit and falls back to 0", () => {
    expect(typeKeys(["4", "2", "Backspace"])).toBe("4");
    expect(typeKeys(["4", "Backspace"])).toBe("0");
    expect(applyNumberInput("-7", "Backspace")).toBe("0");
  });

  it("toggles the sign only when negatives are allowed", () => {
    expect(typeKeys(["5", "±"])).toBe("-5");
    expect(typeKeys(["5", "±", "±"])).toBe("5");
    expect(typeKeys(["5", "±"], "0", false)).toBe("5");
    expect(typeKeys(["±"])).toBe("0");
  });

  it("resets with C", () => {
    expect(typeKeys(["9", "9", "C"])).toBe("0");
  });

  it("caps the number of digits", () => {
    const keys = Array.from({ length: MAX_INPUT_DIGITS + 5 }, () => "9");
    expect(typeKeys(keys).length).toBe(MAX_INPUT_DIGITS);
  });
});

describe("formatting", () => {
  it("groups thousands while keeping what was typed", () => {
    expect(formatNumberInput("1000000")).toBe("1,000,000");
    expect(formatNumberInput("1234.")).toBe("1,234.");
    expect(formatNumberInput("-1234.50")).toBe("−1,234.50");
  });

  it("parses a trailing decimal point", () => {
    expect(parseNumberInput("12.")).toBe(12);
  });

  it("formats computed numbers with a fraction limit", () => {
    expect(formatComputedNumber(61.538461, 2)).toBe("61.54");
    expect(formatComputedNumber(16250, 0)).toBe("16,250");
    expect(formatComputedNumber(-3.5, 2)).toBe("−3.5");
  });
});
