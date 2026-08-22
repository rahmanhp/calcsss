"use client";

import { useEffect, useState } from "react";
import { PanelCalculator, PanelHistory, type CalculatorMode } from "@/app/_components/panel";
import styles from "./Calculator.module.css";

const CALCULATOR_MODE_KEY = "calcsss-calculator-mode";

export default function Calculator() {
  const [mode, setMode] = useState<CalculatorMode>("standard");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  useEffect(() => {
    const storedMode = localStorage.getItem(CALCULATOR_MODE_KEY);
    if (storedMode === "standard" || storedMode === "scientific") {
      setMode(storedMode);
    }
  }, []);

  const handleModeChange = (nextMode: CalculatorMode) => {
    setMode(nextMode);
    localStorage.setItem(CALCULATOR_MODE_KEY, nextMode);
  };

  const handleToggleHistory = () => setIsHistoryOpen((prev) => !prev);
  const handleCloseHistory = () => setIsHistoryOpen(false);

  return (
    <div className={styles.calculator}>
      <PanelCalculator
        mode={mode}
        isHistoryOpen={isHistoryOpen}
        onModeChange={handleModeChange}
        onToggleHistory={handleToggleHistory}
      />
      {isHistoryOpen && <PanelHistory onClose={handleCloseHistory} />}
    </div>
  );
}
