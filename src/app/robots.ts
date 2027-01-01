import type { MetadataRoute } from "next";
import { SITE_URL } from "@/app/_utils/site";

/** Written as a plain file by the static export. */
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  // Only production is indexable; dev/staging previews must not compete with it in search.
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
