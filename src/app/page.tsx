import type { Metadata } from "next";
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
    </>
  );
}
