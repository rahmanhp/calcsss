import { describe, expect, it } from "vitest";
import { fitResultText } from "../calculatorDisplay";

describe("fitResultText", () => {
  it("keeps a result that fits, with thousands separators", () => {
    expect(fitResultText("1234567", 20)).toBe("1,234,567");
    expect(fitResultText("-42.5", 20)).toBe("-42.5");
  });

  it("drops decimals before anything else", () => {
    expect(fitResultText("0.333333333333", 8)).toBe("0.333333");
    expect(fitResultText("1234.56789", 8)).toBe("1,234.57");
  });

  it("switches to scientific notation when the integer part is too long", () => {
    const text = fitResultText("121932631112635269", 12);
    expect(text.length).toBeLessThanOrEqual(12);
    expect(text).toMatch(/^1\.21\d*e\+17$/);
  });

  it("uses scientific notation for tiny values instead of rounding them to zero", () => {
    expect(fitResultText("0.000000123456", 8)).toBe("1.235e-7");
  });

  it("leaves non-numeric results alone", () => {
    expect(fitResultText("Error", 3)).toBe("Error");
  });
});
