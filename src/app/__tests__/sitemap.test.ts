import { describe, expect, it } from "vitest";
import packageJson from "../../../package.json";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { getCurrentRelease, readChangelogEntries } from "@/app/_utils/changelogFile";

describe("sitemap lastModified", () => {
  it("the version in package.json has a CHANGELOG entry", () => {
    expect(readChangelogEntries().some((entry) => entry.version === packageJson.version)).toBe(true);
  });

  it("is the live release's date from CHANGELOG.md on every URL, not the build time", () => {
    const { isoDate } = getCurrentRelease();
    const expected = new Date(`${isoDate}T00:00:00Z`).toISOString();
    const entries = sitemap();
    expect(entries.length).toBeGreaterThan(0);
    for (const entry of entries) expect(new Date(entry.lastModified!).toISOString()).toBe(expected);
  });

  it("is the same on every build", () => {
    const first = sitemap().map((entry) => String(entry.lastModified));
    const second = sitemap().map((entry) => String(entry.lastModified));
    expect(second).toEqual(first);
  });

  it("keeps changeFrequency and priority per mode", () => {
    const entries = sitemap();
    const home = entries.find((entry) => entry.url === "https://calcsss.vercel.app");
    expect(home).toMatchObject({ changeFrequency: "monthly", priority: 1 });
    const currency = entries.filter((entry) => entry.url.endsWith("/currency-converter"));
    expect(currency.length).toBeGreaterThan(0);
    expect(currency.every((entry) => entry.changeFrequency === "daily")).toBe(true);
  });
});

describe("robots", () => {
  it("blocks previews and allows production", () => {
    const original = process.env.VERCEL_ENV;
    process.env.VERCEL_ENV = "preview";
    expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
    process.env.VERCEL_ENV = "production";
    expect(robots()).toMatchObject({ sitemap: "https://calcsss.vercel.app/sitemap.xml" });
    process.env.VERCEL_ENV = original;
  });
});
