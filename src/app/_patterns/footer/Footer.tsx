"use client";

import { useI18n } from "@/app/_i18n";
import styles from "./Footer.module.css";

export default function Footer() {
  const { m } = useI18n();
  const year = new Date().getFullYear();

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
