import { Calculator } from "@/app/_patterns/calculator";
import styles from "./SectionHero.module.css";

export default function SectionHero() {
  return (
    <section className={styles.section}>
      <div className={styles.headingGroup}>
        <h1 className={styles.title}>
          Simply. Calculate.
        </h1>
        <p className={styles.caption}>
          A calculator that counts in style. Every operation, every result, in motion.
        </p>
      </div>
      <Calculator />
    </section>
  );
}
