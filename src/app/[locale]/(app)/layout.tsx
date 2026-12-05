import { readChangelogEntries, getCurrentRelease } from "@/app/_utils/changelogFile";
import { AppShell } from "@/app/_templates/app-shell";

/**
 * Shared by every mode route, so the calculator (and its expression, memory and history)
 * stays mounted while switching modes; only the guide below it changes per page.
 */
export default function AppLayout({ children }: LayoutProps<"/[locale]">) {
  const changelogEntries = readChangelogEntries();
  const release = getCurrentRelease(changelogEntries);

  return (
    <AppShell version={release.version} releaseDate={release.isoDate} changelogEntries={changelogEntries}>
      {children}
    </AppShell>
  );
}
