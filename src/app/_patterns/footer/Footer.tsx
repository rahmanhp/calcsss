import { SiteLinks } from "@/app/_patterns/site-links";
import styles from "./Footer.module.css";

interface FooterProps {
  onOpenChangelog: () => void;
}

export default function Footer({ onOpenChangelog }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <SiteLinks className={styles.links} label="Footer" onOpenChangelog={onOpenChangelog} />
      <p className={styles.meta}>
        © {year} Calcsss <span aria-hidden="true">·</span> Created by Rahman Haryanto{" "}
        <span aria-hidden="true">·</span> History is saved only in this browser
      </p>
    </footer>
  );
}
