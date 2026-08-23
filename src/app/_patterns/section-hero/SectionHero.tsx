import dynamic from "next/dynamic";
import styles from "./SectionHero.module.css";

const Calculator = dynamic(() => import("@/app/_patterns/calculator").then((mod) => mod.Calculator), {
  ssr: false,
});

interface SectionHeroProps {
  onCalculatorReady?: () => void;
  isPageRevealed?: boolean;
}

export default function SectionHero({ onCalculatorReady, isPageRevealed }: SectionHeroProps) {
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
      <Calculator onReady={onCalculatorReady} isPageRevealed={isPageRevealed} />
    </section>
  );
}
