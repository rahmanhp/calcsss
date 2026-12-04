import fs from "node:fs";
import path from "node:path";
import packageJson from "../../../../package.json";
import { parseChangelog } from "@/app/_utils/changelog";
import { AppShell } from "@/app/_templates/app-shell";

/**
 * Shared by every mode route, so the calculator (and its expression, memory and history)
 * stays mounted while switching modes; only the guide below it changes per page.
 */
export default function AppLayout({ children }: LayoutProps<"/[locale]">) {
  const changelogEntries = parseChangelog(fs.readFileSync(path.join(process.cwd(), "CHANGELOG.md"), "utf-8"));
  const currentEntry = changelogEntries.find((entry) => entry.version === packageJson.version);

  return (
    <AppShell
      version={packageJson.version}
      releaseDate={currentEntry?.isoDate ?? null}
      changelogEntries={changelogEntries}
    >
      {children}
    </AppShell>
  );
}
