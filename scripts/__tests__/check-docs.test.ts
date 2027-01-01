import { describe, expect, it } from "vitest";
import { findBrokenLinks } from "../check-docs";

describe("findBrokenLinks", () => {
  const exists = (file: string) => file === "docs/SEO.md";

  it("resolves links from the file's own folder and ignores headings", () => {
    expect(findBrokenLinks("docs/a.md", "[x](SEO.md#pages) [y](../docs/SEO.md) [z](#here)", exists)).toEqual([]);
    expect(findBrokenLinks("docs/history/a.md", "[x](SEO.md)", exists)).toEqual(["SEO.md"]);
  });

  it("skips other sites and code", () => {
    expect(findBrokenLinks("a.md", "[x](https://x.dev) `[y](no.md)`\n```\n[z](no.md)\n```", exists)).toEqual([]);
  });
});
