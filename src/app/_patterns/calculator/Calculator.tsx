"use client";

import { useEffect, useRef, useState } from "react";
import { evaluateExpression, type AngleMode } from "@/app/_utils/calculatorEngine";
import { clearHistory, loadHistory, saveHistoryEntry, type HistoryEntry } from "@/app/_utils/calculatorHistory";
import { applyCalculatorInput } from "@/app/_utils/calculatorInput";
import { stringToTokens, tokensToExpressionString, type CalcToken } from "@/app/_utils/calculatorToken";
import { PanelCalculator, PanelHistory, type CalculatorMode } from "@/app/_components/panel";
import styles from "./Calculator.module.css";

const CALCULATOR_MODE_KEY = "calcsss-calculator-mode";
const CONTINUATION_INPUTS = ["+", "−", "×", "÷", "x^y"];

export default function Calculator() {
  const [mode, setMode] = useState<CalculatorMode>("standard");
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [tokens, setTokens] = useState<CalcToken[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [calculatorHeight, setCalculatorHeight] = useState<number | null>(null);
  const calculatorPanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedMode = localStorage.getItem(CALCULATOR_MODE_KEY);
    if (storedMode === "standard" || storedMode === "scientific") {
      setMode(storedMode);
    }
    setHistory(loadHistory());
  }, []);

  useEffect(() => {
    const node = calculatorPanelRef.current;
    if (!node) return;
    const observer = new ResizeObserver(([entry]) => {
      setCalculatorHeight(entry.contentRect.height);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const handleModeChange = (nextMode: CalculatorMode) => {
    setMode(nextMode);
    localStorage.setItem(CALCULATOR_MODE_KEY, nextMode);
  };

  const handleToggleHistory = () => setIsHistoryOpen((prev) => !prev);
  const handleCloseHistory = () => setIsHistoryOpen(false);
  const handleClearHistory = () => setHistory(clearHistory());

  const handleUseHistoryValue = (value: string) => {
    setResult(null);
    setTokens(stringToTokens(value));
  };

  const handleInput = (value: string) => {
    if (value === "Rad" || value === "Deg") {
      setAngleMode((prev) => (prev === "deg" ? "rad" : "deg"));
      return;
    }

    if (result !== null) {
      if (value === "C" || value === "CE") {
        setResult(null);
        setTokens([]);
        return;
      }
      const continuesFromResult = CONTINUATION_INPUTS.includes(value);
      const startingTokens = continuesFromResult ? stringToTokens(result) : [];
      setResult(null);
      setTokens(applyCalculatorInput(startingTokens, value).tokens);
      return;
    }

    const { tokens: nextTokens, action } = applyCalculatorInput(tokens, value);

    if (action === "evaluate") {
      if (tokens.length === 0) return;
      const expressionString = tokensToExpressionString(nextTokens);
      try {
        const evaluated = String(evaluateExpression(nextTokens, angleMode));
        setTokens(nextTokens);
        setResult(evaluated);
        setHistory(saveHistoryEntry({ expression: expressionString, result: evaluated }));
      } catch {
        setResult("Error");
      }
      return;
    }

    setTokens(nextTokens);
  };

  return (
    <div className={styles.calculator}>
      <div ref={calculatorPanelRef}>
        <PanelCalculator
          mode={mode}
          isHistoryOpen={isHistoryOpen}
          tokens={tokens}
          result={result}
          angleMode={angleMode}
          onModeChange={handleModeChange}
          onToggleHistory={handleToggleHistory}
          onInput={handleInput}
        />
      </div>
      {isHistoryOpen && (
        <PanelHistory
          entries={history}
          maxHeight={calculatorHeight}
          onClose={handleCloseHistory}
          onClearHistory={handleClearHistory}
          onUseValue={handleUseHistoryValue}
        />
      )}
    </div>
  );
}
