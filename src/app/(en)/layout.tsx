import { SiteLayout, buildSiteMetadata, siteViewport } from "@/app/_templates/site-layout";

export const metadata = buildSiteMetadata("en");
export const viewport = siteViewport;

/** English keeps the unprefixed URLs (`/`, `/unit-converter`, …). */
export default function EnglishLayout({ children }: LayoutProps<"/">) {
  return <SiteLayout locale="en">{children}</SiteLayout>;
}
