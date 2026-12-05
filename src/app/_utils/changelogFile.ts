import fs from "node:fs";
import path from "node:path";
import packageJson from "../../../package.json";
import { getReleaseDate, parseChangelog, type ChangelogEntry } from "@/app/_utils/changelog";

/** Server only: the parsed `CHANGELOG.md`, read at build time. */
export function readChangelogEntries(): ChangelogEntry[] {
  return parseChangelog(fs.readFileSync(path.join(process.cwd(), "CHANGELOG.md"), "utf-8"));
}

/** The version in `package.json` and its release date from `CHANGELOG.md`. */
export function getCurrentRelease(entries: ChangelogEntry[] = readChangelogEntries()) {
  return { version: packageJson.version, isoDate: getReleaseDate(entries, packageJson.version) };
}
