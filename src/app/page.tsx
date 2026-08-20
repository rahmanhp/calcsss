import type { Metadata } from "next";
import { Suspense } from "react";
import { SinglePageNotice } from "@/app/_components/single-page-notice";
import { SectionHero } from "@/app/_patterns/section-hero";
import { Button, ButtonIcon, ButtonIconHelper } from "@/app/_components/button";
import { Copy, Plus } from "@phosphor-icons/react/dist/ssr";
import { LogoApp, LogoWordmark } from "@/app/_components/logo";
import { Link } from "@/app/_components/navigation";
import { Snackbar } from "@/app/_components/snackbar";
import { Tooltip } from "@/app/_components/tooltip";

export const metadata: Metadata = {
  title: {
    absolute: "Simply. Calculate. — Calcsss",
  },
};

export default function Home() {
  return (
    <>
      <SectionHero />

      <div style={{ display: "flex", flexWrap: "wrap", gap: 16, padding: 32 }}>
        <LogoApp theme="light" />
        <LogoApp theme="dark" />
        <LogoWordmark theme="light" />
        <LogoWordmark theme="dark" />
        <Button href="#" theme="light" variant="brand">Button light brand</Button>
        <Button href="#" theme="light" variant="neutral">Button light neutral</Button>
        <Button href="#" theme="dark" variant="brand">Button dark brand</Button>
        <Button href="#" theme="dark" variant="neutral">Button dark neutral</Button>
        <ButtonIcon icon={<Plus size={24} weight="regular" />} label="Add" theme="dark" />
        <ButtonIcon icon={<Plus size={24} weight="regular" />} label="Add" theme="dark" disabled />
        <ButtonIconHelper icon={<Copy size={16} weight="regular" />} label="Copy" theme="dark" />
        <ButtonIconHelper icon={<Copy size={16} weight="regular" />} label="Copy" theme="dark" disabled />
        <Link href="#" theme="light">Link light</Link>
        <Link href="#" theme="dark">Link dark</Link>
        <Snackbar message="Snackbar light" theme="light" />
        <Snackbar message="Snackbar dark" theme="dark" />
        <Tooltip message="Tooltip light" theme="light" />
        <Tooltip message="Tooltip dark" theme="dark" />
      </div>

      <Suspense fallback={null}>
        <SinglePageNotice />
      </Suspense>
    </>
  );
}
