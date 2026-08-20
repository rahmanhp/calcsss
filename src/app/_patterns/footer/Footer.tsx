import { Link } from "@/app/_components/navigation";
import packageJson from "../../../../package.json";
import styles from "./Footer.module.css";

const FOOTER_LINKS = [
  { label: "Send Feedback", href: "mailto:rahmanhape@gmail.com", isExternal: true },
  { label: "Changelog", href: "/changelog" },
  { label: "Support This", href: "https://paypal.me/rahmanhape", isExternal: true },
];

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <nav className={styles.linkGroup} aria-label="Footer">
        {FOOTER_LINKS.map(({ label, href, isExternal }) => (
          <Link key={label} href={href} target={isExternal ? "_blank" : undefined}>
            {label}
          </Link>
        ))}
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
