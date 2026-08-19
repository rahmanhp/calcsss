import type { Metadata } from "next";
import { Suspense } from "react";
import { SinglePageNotice } from "@/app/_components/single-page-notice";
import { SectionHero } from "@/app/_patterns/section-hero";

export const metadata: Metadata = {
  title: {
    absolute: "Simply. Calculate. — Calcsss",
  },
};

export default function Home() {
  return (
    <>
      <SectionHero />
      <Suspense fallback={null}>
        <SinglePageNotice />
      </Suspense>
    </>
  );
}
