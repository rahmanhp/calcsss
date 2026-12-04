"use client";

import NextLink from "next/link";
import { SUPPORT_URL } from "@/app/_utils/site";
import { LogoWordmark } from "@/app/_components/logo";
import { LanguageMenu } from "./LanguageMenu";
import { NavMenu } from "./NavMenu";
import { ReleaseBadge } from "./ReleaseBadge";
import styles from "./Navbar.module.css";
import { localizePath, useI18n } from "@/app/_i18n";

interface NavbarProps {
  version: string;
  releaseDate: string | null;
  onOpenChangelog: () => void;
}

export default function Navbar({ version, releaseDate, onOpenChangelog }: NavbarProps) {
  const { m, locale } = useI18n();
  return (
    <header className={styles.navbar}>
      <div className={styles.brand}>
        <NextLink href={localizePath("/", locale)} className={styles.logoLink} aria-label={m.common.home}>
          <LogoWordmark />
        </NextLink>
        <ReleaseBadge version={version} isoDate={releaseDate} onOpenChangelog={onOpenChangelog} />
      </div>
      <nav className={styles.links} aria-label={m.nav.site}>
        <button type="button" className={`${styles.link} pressable`} aria-haspopup="dialog" onClick={onOpenChangelog}>
          {m.nav.changelog}
        </button>
        <a className={`${styles.link} pressable`} href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
          {m.nav.support}
        </a>
        <LanguageMenu />
      </nav>
      <NavMenu onOpenChangelog={onOpenChangelog} />
    </header>
  );
}
