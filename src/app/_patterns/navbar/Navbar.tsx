"use client";

import NextLink from "next/link";
import { SUPPORT_URL } from "@/app/_utils/site";
import { LogoWordmark } from "@/app/_components/logo";
import { NavMenu } from "./NavMenu";
import { ReleaseBadge } from "./ReleaseBadge";
import styles from "./Navbar.module.css";

interface NavbarProps {
  version: string;
  releaseDate: string | null;
  onOpenChangelog: () => void;
}

export default function Navbar({ version, releaseDate, onOpenChangelog }: NavbarProps) {
  return (
    <header className={styles.navbar}>
      <div className={styles.brand}>
        <NextLink href="/" className={styles.logoLink} aria-label="Calcsss home">
          <LogoWordmark />
        </NextLink>
        <ReleaseBadge version={version} isoDate={releaseDate} onOpenChangelog={onOpenChangelog} />
      </div>
      <nav className={styles.links} aria-label="Site">
        <button type="button" className={`${styles.link} pressable`} aria-haspopup="dialog" onClick={onOpenChangelog}>
          Changelog
        </button>
        <a className={`${styles.link} pressable`} href={SUPPORT_URL} target="_blank" rel="noopener noreferrer">
          Support
        </a>
      </nav>
      <NavMenu onOpenChangelog={onOpenChangelog} />
    </header>
  );
}
