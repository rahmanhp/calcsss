import type { MetadataRoute } from "next";
import { absoluteUrl, languageAlternates } from "@/app/_content/seo";
import { LOCALES } from "@/app/_i18n/config";
import { getCurrentRelease } from "@/app/_utils/changelogFile";
import { MODES } from "@/app/_utils/modes";

/** Written as a plain file by the static export. */
export const dynamic = "force-static";

/**
 * Every mode in every language, each listing its translations (hreflang) for search engines.
 * `lastModified` is the live release's date from CHANGELOG.md (the same date as the release badge), so pages only
 * look changed when a release ships, not on every build.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const { isoDate } = getCurrentRelease();
  const lastModified = isoDate ? new Date(`${isoDate}T00:00:00Z`) : undefined;
  return MODES.flatMap((definition) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(definition.path, locale),
      ...(lastModified && { lastModified }),
      changeFrequency: definition.id === "currency" ? ("daily" as const) : ("monthly" as const),
      priority: definition.path === "/" ? (locale === "en" ? 1 : 0.9) : 0.8,
      alternates: { languages: languageAlternates(definition.path) },
    }))
  );
}
