"use client";

import { useEffect, useState } from "react";
import { evaluateExpression, type AngleMode } from "@/app/_utils/calculatorEngine";
import { loadHistory, saveHistoryEntry, type HistoryEntry } from "@/app/_utils/calculatorHistory";
import { applyCalculatorInput } from "@/app/_utils/calculatorInput";
import { PanelCalculator, PanelHistory, type CalculatorMode } from "@/app/_components/panel";
import styles from "./Calculator.module.css";

const CALCULATOR_MODE_KEY = "calcsss-calculator-mode";

export default function Calculator() {
  const [mode, setMode] = useState<CalculatorMode>("standard");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [expression, setExpression] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [history, setHistory] = useState<HistoryEntry[]>([]);

  useEffect(() => {
    const storedMode = localStorage.getItem(CALCULATOR_MODE_KEY);
    if (storedMode === "standard" || storedMode === "scientific") {
      setMode(storedMode);
    }
    setHistory(loadHistory());
  }, []);

  const handleModeChange = (nextMode: CalculatorMode) => {
    setMode(nextMode);
    localStorage.setItem(CALCULATOR_MODE_KEY, nextMode);
  };

  const handleToggleHistory = () => setIsHistoryOpen((prev) => !prev);
  const handleCloseHistory = () => setIsHistoryOpen(false);

  const handleInput = (value: string) => {
    if (value === "Rad" || value === "Deg") {
      setAngleMode((prev) => (prev === "deg" ? "rad" : "deg"));
      return;
    }

    if (result !== null) {
      setResult(null);
      if (value === "C" || value === "CE") {
        setExpression("");
        return;
      }
      setExpression(applyCalculatorInput("", value).expression);
      return;
    }

    const { expression: nextExpression, action } = applyCalculatorInput(expression, value);

    if (action === "evaluate") {
      if (!expression.trim()) return;
      try {
        const evaluated = String(evaluateExpression(expression, angleMode));
        setResult(evaluated);
        setHistory(saveHistoryEntry({ expression, result: evaluated }));
      } catch {
        setResult("Error");
      }
      return;
    }

    setExpression(nextExpression);
  };

  return (
    <div className={styles.calculator}>
      <PanelCalculator
        mode={mode}
        isHistoryOpen={isHistoryOpen}
        expression={expression}
        result={result}
        angleMode={angleMode}
        onModeChange={handleModeChange}
        onToggleHistory={handleToggleHistory}
        onInput={handleInput}
      />
      {isHistoryOpen && <PanelHistory entries={history} onClose={handleCloseHistory} />}
    </div>
  );
}
