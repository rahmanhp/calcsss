import { buildModeMetadata } from "@/app/_content/seo";
import { ModePage } from "@/app/_patterns/mode-guide";

export const metadata = buildModeMetadata("date");

export default function Page() {
  return <ModePage mode="date" locale="en" />;
}
