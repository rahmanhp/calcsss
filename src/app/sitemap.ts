import type { MetadataRoute } from "next";
import { MODES } from "@/app/_utils/modes";
import { SITE_URL } from "@/app/_utils/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return MODES.map((definition) => ({
    url: definition.path === "/" ? SITE_URL : `${SITE_URL}${definition.path}`,
    lastModified,
    changeFrequency: definition.id === "currency" ? "daily" : "monthly",
    priority: definition.path === "/" ? 1 : 0.8,
  }));
}
