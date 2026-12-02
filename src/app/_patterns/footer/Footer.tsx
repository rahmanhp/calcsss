import styles from "./Footer.module.css";

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className={styles.footer}>
      <p className={styles.meta}>
        © {year} Calcsss <span aria-hidden="true">·</span> Created by Rahman Haryanto{" "}
        <span className={styles.optional}>
          <span aria-hidden="true">·</span> History stays in this browser
        </span>
      </p>
    </footer>
  );
}
