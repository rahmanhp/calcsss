import { describe, expect, it } from "vitest";
import { getModeFromPathname, MODES } from "@/app/_utils/modes";

describe("getModeFromPathname", () => {
  it("maps each route to its mode", () => {
    for (const definition of MODES) expect(getModeFromPathname(definition.path)).toBe(definition.id);
  });

  it("ignores a trailing slash and falls back to Standard", () => {
    expect(getModeFromPathname("/unit-converter/")).toBe("convert");
    expect(getModeFromPathname("/nope")).toBe("standard");
    expect(getModeFromPathname(null)).toBe("standard");
  });

  it("reads the mode under a language prefix", () => {
    expect(getModeFromPathname("/id/unit-converter")).toBe("convert");
    expect(getModeFromPathname("/ja")).toBe("standard");
    expect(getModeFromPathname("/de/date-calculator")).toBe("date");
  });

  it("gives every mode a unique Alt shortcut", () => {
    expect(new Set(MODES.map((definition) => definition.shortcut)).size).toBe(MODES.length);
  });
});
