"use client";

import { useI18n } from "@/app/_i18n";
import styles from "./Footer.module.css";

interface FooterProps {
  /** From the build, never the visitor's clock: a page built in December must still match its HTML in January. */
  year: string;
}

export default function Footer({ year }: FooterProps) {
  const { m } = useI18n();

  return (
    <footer className={styles.footer}>
      <p className={styles.meta}>
        © {year} Calcsss <span aria-hidden="true">·</span> {m.footer.createdBy}{" "}
        <span className={styles.optional}>
          <span aria-hidden="true">·</span> {m.footer.historyLocal}
        </span>
      </p>
    </footer>
  );
}
