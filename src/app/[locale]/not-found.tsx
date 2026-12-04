"use client";

import NextLink from "next/link";
import { LogoWordmark } from "@/app/_components/logo";
import { localizePath, useI18n } from "@/app/_i18n";
import { MODES } from "@/app/_utils/modes";
import styles from "./not-found.module.css";

/**
 * Client component so it can read the language from `I18nProvider` (a not-found page gets no params).
 * The tool links use the short mode names; `noindex` comes from the catch-all route's status.
 */
export default function NotFound() {
  const { locale, m } = useI18n();
  return (
    <main className={styles.notFound}>
      <title>{`${m.notFound.metaTitle} | Calcsss`}</title>
      <meta name="robots" content="noindex, follow" />
      <NextLink href={localizePath("/", locale)} aria-label={m.common.home}>
        <LogoWordmark />
      </NextLink>
      <h1 className={styles.title}>{m.notFound.title}</h1>
      <p className={styles.text}>{m.notFound.text}</p>
      <ul className={styles.links}>
        {MODES.map((definition) => (
          <li key={definition.id}>
            <NextLink href={localizePath(definition.path, locale)} className={styles.link}>
              {m.modes[definition.id]}
            </NextLink>
          </li>
        ))}
      </ul>
    </main>
  );
}
