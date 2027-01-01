import { describe, expect, it } from "vitest";
import { getReleaseProblems, parseReleaseArgs } from "../release-guard";

const changelog = `# Changelog

## [2.5.0](https://github.com/rahmanhp/calcsss/compare/v2.4.0...v2.5.0) (2027-01-02)

### Features

- Something new

## [2.4.0](https://github.com/rahmanhp/calcsss/compare/v2.3.0...v2.4.0) (2026-12-23)
`;
const ready = { version: "2.5.0", branch: "dev", isClean: true, changelog };

describe("getReleaseProblems", () => {
  it("lets a written version on a clean dev through", () => {
    expect(getReleaseProblems(ready)).toEqual([]);
  });

  it("stops without an entry or with an empty one", () => {
    expect(getReleaseProblems({ ...ready, version: "2.6.0" })).toHaveLength(1);
    expect(getReleaseProblems({ ...ready, version: "2.4.0" })).toHaveLength(1);
  });

  it("stops on another branch and with open changes", () => {
    expect(getReleaseProblems({ ...ready, branch: "main", isClean: false })).toHaveLength(2);
  });
});

describe("parseReleaseArgs", () => {
  it("takes a version, a level or nothing", () => {
    expect(parseReleaseArgs(["2.5.0"])).toBe("2.5.0");
    expect(parseReleaseArgs(["minor"])).toBe("minor");
    expect(parseReleaseArgs([])).toBeUndefined();
  });

  it("refuses anything else instead of guessing", () => {
    expect(() => parseReleaseArgs(["2.5"])).toThrow();
    expect(() => parseReleaseArgs(["chore: release", "2.5.0"])).toThrow();
  });
});
