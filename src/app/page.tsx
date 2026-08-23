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

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "Calcsss",
  url: "https://calcsss.vercel.app",
  applicationCategory: "UtilitiesApplication",
  operatingSystem: "Any",
  description: "Calcsss is a simple, fast web calculator with Standard and Scientific modes.",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD",
  },
};

export default function Page() {
  const changelogRaw = fs.readFileSync(path.join(process.cwd(), "CHANGELOG.md"), "utf-8");
  const changelogEntries = parseChangelog(changelogRaw);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }} />
      <Home currentVersion={packageJson.version} changelogEntries={changelogEntries} />
    </>
  );
}
