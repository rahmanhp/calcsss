import type { Metadata } from "next";
import NextLink from "next/link";
import { MODE_CONTENT } from "@/app/_content/modeContent";
import { MODES } from "@/app/_utils/modes";
import { LogoWordmark } from "@/app/_components/logo";
import styles from "./not-found.module.css";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return (
    <main className={styles.notFound}>
      <NextLink href="/" aria-label="Calcsss home">
        <LogoWordmark />
      </NextLink>
      <h1 className={styles.title}>This page doesn&apos;t exist</h1>
      <p className={styles.text}>The link may be old or mistyped. Pick a tool instead:</p>
      <ul className={styles.links}>
        {MODES.map((definition) => (
          <li key={definition.id}>
            <NextLink href={definition.path} className={styles.link}>
              {MODE_CONTENT[definition.id].h1}
            </NextLink>
          </li>
        ))}
      </ul>
    </main>
  );
}
