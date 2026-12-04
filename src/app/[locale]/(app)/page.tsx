import { buildModeMetadata } from "@/app/_content/seo";
import { resolveLocale } from "@/app/_i18n/config";
import { ModePage } from "@/app/_patterns/mode-guide";

export async function generateMetadata({ params }: PageProps<"/[locale]">) {
  return buildModeMetadata("standard", resolveLocale((await params).locale));
}

export default async function Page({ params }: PageProps<"/[locale]">) {
  return <ModePage mode="standard" locale={resolveLocale((await params).locale)} />;
}
