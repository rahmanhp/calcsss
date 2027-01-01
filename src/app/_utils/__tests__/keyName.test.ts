import { describe, expect, it } from "vitest";
import { getKeyName } from "@/app/_utils/keyName";

describe("getKeyName", () => {
  it("starts with the visible text when the label doesn't contain it", () => {
    expect(getKeyName("MC", "Memory clear")).toBe("MC, Memory clear");
    expect(getKeyName("M−", "Memory subtract")).toBe("M−, Memory subtract");
    expect(getKeyName("00", "Double zero")).toBe("00, Double zero");
  });

  it("leaves symbols and labels that already say it", () => {
    expect(getKeyName("√", "Square root")).toBe("Square root");
    expect(getKeyName("x²", "x squared")).toBe("x squared");
    expect(getKeyName("sin", "Sine")).toBe("Sine");
    expect(getKeyName("DEG", "Deg")).toBe("Deg");
  });
});
