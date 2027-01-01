import { readChangelogEntries } from "@/app/_utils/changelogFile";

export const dynamic = "force-static";

/** `/changelog.json`: the parsed `CHANGELOG.md`, loaded when the changelog opens so no page carries it. */
export function GET() {
  return Response.json(readChangelogEntries());
}
