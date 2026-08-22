"use client";

import { useEffect, useRef, useState } from "react";
import { tokenizeForDisplay } from "@/app/_utils/calculatorDisplay";
import styles from "./DisplayCalculator.module.css";

interface DisplayCalculatorProps {
  expression: string;
  result: string | null;
}

interface ExpressionRowProps {
  expression: string;
  variant: "active" | "history";
}

function ExpressionRow({ expression, variant }: ExpressionRowProps) {
  const rowRef = useRef<HTMLDivElement>(null);
  const [isOverflowing, setIsOverflowing] = useState(false);

  useEffect(() => {
    const node = rowRef.current;
    if (!node) return;

    const checkOverflow = () => setIsOverflowing(node.scrollWidth > node.clientWidth);
    checkOverflow();

    const observer = new ResizeObserver(checkOverflow);
    observer.observe(node);
    return () => observer.disconnect();
  }, [expression]);

  const variantClassName = variant === "active" ? styles.rowActive : styles.rowHistory;

  return (
    <div className={styles.rowWrapper}>
      {isOverflowing && <div className={styles.gradient} />}
      <div
        ref={rowRef}
        className={`${styles.row} ${variantClassName}`}
        data-size={isOverflowing ? "small" : "default"}
      >
        {tokenizeForDisplay(expression).map((token, index) => (
          <span key={index} className={token.type === "operator" ? styles.operator : styles.value}>
            {token.text}
          </span>
        ))}
      </div>
    </div>
  );
}

export function DisplayCalculator({ expression, result }: DisplayCalculatorProps) {
  return (
    <div className={styles.display}>
      {result !== null && <ExpressionRow expression={expression} variant="history" />}
      {result !== null ? (
        <span className={styles.result}>{result}</span>
      ) : (
        <ExpressionRow expression={expression} variant="active" />
      )}
    </div>
  );
}
