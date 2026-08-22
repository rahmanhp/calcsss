import { Link, LinkDialog } from "@/app/_components/navigation";
import packageJson from "../../../../package.json";
import styles from "./Footer.module.css";

interface FooterProps {
  onOpenChangelog: () => void;
}

export default function Footer({ onOpenChangelog }: FooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <nav className={styles.linkGroup} aria-label="Footer">
        <Link href="mailto:rahmanhape@gmail.com?subject=Feedback%20for%20Calcsss" target="_blank">
          Send Feedback
        </Link>
        <LinkDialog onOpen={onOpenChangelog}>Changelog</LinkDialog>
        <Link href="https://paypal.me/rahmanhape" target="_blank">
          Support This
        </Link>
      </nav>
      <div className={styles.meta}>
        <p>
          © {year} Calcsss. All Rights Reserved.&nbsp;&nbsp;<span aria-hidden="true">·</span>&nbsp;&nbsp;v{packageJson.version}{" "}&nbsp;&nbsp;<span aria-hidden="true">·</span>&nbsp;&nbsp;Created by Rahman Haryanto
        </p>
        <p className={styles.disclaimer}>
          This app stores your calculation history locally in your browser. No data is sent to any server.
        </p>
      </div>
    </footer>
  );
}
