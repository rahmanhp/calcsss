import type { Metadata } from "next";
import fs from "node:fs";
import path from "node:path";
import packageJson from "../../package.json";
import { parseChangelog } from "@/app/_utils/changelog";
import { Home } from "@/app/_templates/home";

export const metadata: Metadata = {
  title: {
    absolute: "Simply. Calculate. — Calcsss",
  },
};

export default function Page() {
  const changelogRaw = fs.readFileSync(path.join(process.cwd(), "CHANGELOG.md"), "utf-8");
  const changelogEntries = parseChangelog(changelogRaw);

  return <Home currentVersion={packageJson.version} changelogEntries={changelogEntries} />;
}
