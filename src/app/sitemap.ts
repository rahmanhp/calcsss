import type { MetadataRoute } from "next";
import { absoluteUrl, languageAlternates } from "@/app/_content/seo";
import { LOCALES } from "@/app/_i18n/config";
import { MODES } from "@/app/_utils/modes";

/** Every mode in every language, each listing its translations (hreflang) for search engines. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return MODES.flatMap((definition) =>
    LOCALES.map((locale) => ({
      url: absoluteUrl(definition.path, locale),
      lastModified,
      changeFrequency: definition.id === "currency" ? ("daily" as const) : ("monthly" as const),
      priority: definition.path === "/" ? (locale === "en" ? 1 : 0.9) : 0.8,
      alternates: { languages: languageAlternates(definition.path) },
    }))
  );
}
