import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { getMissingVersions, getReleaseNotes } from "../github-releases.js";

const CHANGELOG = `# Changelog

## [0.1.0](https://github.com/o/r/compare/v0.0.0...v0.1.0) (2026-08-25)

### Features

* Second

## [0.0.0](https://github.com/o/r/tree/v0.0.0) (2026-08-04)

### Features

* First
`;

describe("getReleaseNotes", () => {
  it("keeps each version's own entry, with its date and compare link", () => {
    const notes = getReleaseNotes(CHANGELOG);
    expect([...notes.keys()]).toEqual(["0.1.0", "0.0.0"]);
    expect(notes.get("0.1.0")).toBe(
      "_Released 25 Aug 2026_\n\n### Features\n\n* Second\n\n**Full changelog**: https://github.com/o/r/compare/v0.0.0...v0.1.0",
    );
  });

  it("leaves out the compare link for the first version", () => {
    expect(getReleaseNotes(CHANGELOG).get("0.0.0")).toBe("_Released 4 Aug 2026_\n\n### Features\n\n* First");
  });

  it("reads every version in CHANGELOG.md", () => {
    const changelog = fs.readFileSync("CHANGELOG.md", "utf8");
    expect(getReleaseNotes(changelog).size).toBe(changelog.match(/^## /gm)?.length);
  });
});

describe("getMissingVersions", () => {
  it("lists version tags without a release, oldest first", () => {
    expect(getMissingVersions(["v0.10.0", "v0.9.0", "v0.0.1", "nightly"], ["v0.0.1"])).toEqual(["0.9.0", "0.10.0"]);
  });
});
