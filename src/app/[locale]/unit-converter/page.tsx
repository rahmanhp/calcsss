import { buildModeMetadata } from "@/app/_content/seo";
import { resolveLocale } from "@/app/_i18n/config";
import { ModePage } from "@/app/_patterns/mode-guide";

export async function generateMetadata({ params }: PageProps<"/[locale]/unit-converter">) {
  return buildModeMetadata("convert", resolveLocale((await params).locale));
}

export default async function Page({ params }: PageProps<"/[locale]/unit-converter">) {
  return <ModePage mode="convert" locale={resolveLocale((await params).locale)} />;
}
