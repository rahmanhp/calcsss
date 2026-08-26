import { describe, expect, it } from "vitest";
import { bumpVersion, determineBump } from "../prebump.js";

describe("determineBump", () => {
  it("returns patch for fix commits", () => {
    expect(determineBump(["fix: correct tooltip positioning"])).toBe("patch");
  });

  it("returns minor for feat commits", () => {
    expect(determineBump(["feat: add keyboard shortcut help"])).toBe("minor");
  });

  it("returns major for feat! commits", () => {
    expect(determineBump(["feat!: replace calculator history storage"])).toBe("major");
  });

  it("returns major for fix! commits", () => {
    expect(determineBump(["fix!: change history API"])).toBe("major");
  });

  it("returns major for BREAKING CHANGE footer with valid header", () => {
    const message = "feat: redesign calculator API\n\nBREAKING CHANGE: storage format changed";
    expect(determineBump([message])).toBe("major");
  });

  it("returns major for BREAKING CHANGE footer even without a conventional header", () => {
    const message = "update calculator\n\nBREAKING CHANGE: calculator API changed";
    expect(determineBump([message])).toBe("major");
  });

  it("returns minor when mixing fix and feat", () => {
    expect(determineBump(["fix: fix tooltip", "feat: add history search"])).toBe("minor");
  });

  it("returns major when mixing fix and feat!", () => {
    expect(determineBump(["fix: fix tooltip", "feat!: redesign calculator API"])).toBe("major");
  });

  it("returns patch when no commit matches a known type", () => {
    expect(determineBump(["chore: update dependencies"])).toBe("patch");
  });
});

describe("bumpVersion", () => {
  it("increments major and resets minor/patch", () => {
    expect(bumpVersion("0.2.1", "major")).toBe("1.0.0");
  });

  it("increments minor and resets patch", () => {
    expect(bumpVersion("0.2.1", "minor")).toBe("0.3.0");
  });

  it("increments patch only", () => {
    expect(bumpVersion("0.2.1", "patch")).toBe("0.2.2");
  });
});
