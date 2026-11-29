"use client";

import { useEffect, useLayoutEffect, useState } from "react";
import { useIsNarrowViewport } from "@/app/_hooks/useIsNarrowViewport";
import { evaluateExpression, type AngleMode } from "@/app/_utils/calculatorEngine";
import { clearHistory, HISTORY_LIMIT, loadHistory, saveHistoryEntry, type HistoryEntry } from "@/app/_utils/calculatorHistory";
import { applyCalculatorInput } from "@/app/_utils/calculatorInput";
import { clearMemory, loadMemory, saveMemory } from "@/app/_utils/calculatorMemory";
import { stringToTokens, tokensToExpressionString, type CalcToken } from "@/app/_utils/calculatorToken";
import { PanelCalculator, PanelHistory, type CalculatorMode } from "@/app/_components/panel";
import { BottomSheet } from "@/app/_components/sheet";
import styles from "./Calculator.module.css";

const CALCULATOR_MODE_KEY = "calcsss-calculator-mode";
// v0 stored whether the history panel was open; v1 (1.0.0) always shows history on
// wide screens and uses a bottom sheet on narrow ones, so the key is no longer read.
const LEGACY_HISTORY_OPEN_KEY = "calcsss-history-open";
const CONTINUATION_INPUTS = ["+", "−", "×", "÷", "x^y"];
const INVERSE_FUNCTION_MAP: Record<string, string> = {
  sin: "asin",
  cos: "acos",
  tan: "atan",
  ln: "exp",
  log: "pow10",
};

interface CalculatorProps {
  onReady?: () => void;
  isPageRevealed?: boolean;
}

export default function Calculator({ onReady, isPageRevealed = false }: CalculatorProps) {
  const [mode, setMode] = useState<CalculatorMode>(() => {
    if (typeof window === "undefined") return "standard";
    const storedMode = localStorage.getItem(CALCULATOR_MODE_KEY);
    return storedMode === "standard" || storedMode === "scientific" ? storedMode : "standard";
  });
  const [isHistorySheetOpen, setIsHistorySheetOpen] = useState(false);
  const [tokens, setTokens] = useState<CalcToken[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [invMode, setInvMode] = useState(false);
  const [lastAnswer, setLastAnswer] = useState<number | null>(null);
  // This component only renders on the client (dynamic import with ssr: false), so the
  // stored values can be read once at initialization instead of in a mount effect.
  const [memory, setMemory] = useState<number>(() => (typeof window === "undefined" ? 0 : loadMemory()));
  const [history, setHistory] = useState<HistoryEntry[]>(() => (typeof window === "undefined" ? [] : loadHistory()));
  const [wasNarrowViewport, setWasNarrowViewport] = useState<boolean | null>(null);
  const [reuseSignal, setReuseSignal] = useState(0);
  const [clearSignal, setClearSignal] = useState(0);
  const [clearType, setClearType] = useState<"C" | "CE" | "Backspace" | null>(null);
  const [resultExitSignal, setResultExitSignal] = useState(0);

  const triggerClear = (type: "C" | "CE" | "Backspace") => {
    setClearType(type);
    setClearSignal((tick) => tick + 1);
  };
  const handleResultExitComplete = () => setResult(null);
  const isNarrowViewport = useIsNarrowViewport();

  // Close the history sheet when the viewport grows past the sheet breakpoint, so it
  // doesn't pop open again on the next resize back. Adjusting state while rendering
  // (instead of in an effect) avoids an extra commit with a stale sheet.
  if (wasNarrowViewport !== isNarrowViewport) {
    setWasNarrowViewport(isNarrowViewport);
    if (!isNarrowViewport) setIsHistorySheetOpen(false);
  }

  useLayoutEffect(() => {
    onReady?.();
  }, [onReady]);

  useEffect(() => {
    localStorage.removeItem(LEGACY_HISTORY_OPEN_KEY);
  }, []);

  const handleModeChange = (nextMode: CalculatorMode) => {
    setMode(nextMode);
    localStorage.setItem(CALCULATOR_MODE_KEY, nextMode);
  };

  const handleOpenHistory = () => setIsHistorySheetOpen(true);
  const handleCloseHistorySheet = () => setIsHistorySheetOpen(false);
  const handleClearHistory = () => {
    setHistory(clearHistory());
    if (result !== null) {
      if (tokens.length > 0) triggerClear("C");
      setTokens([]);
      setResultExitSignal((tick) => tick + 1);
      return;
    }
    if (tokens.length > 0) triggerClear("C");
    setTokens([]);
  };
  const handleOverflowSettled = () => setHistory((current) => current.slice(0, HISTORY_LIMIT));

  const handleUseHistoryValue = (value: string) => {
    setResult(null);
    setTokens(stringToTokens(value));
    setReuseSignal((tick) => tick + 1);
  };

  const getCurrentValue = (): number | null => {
    if (result !== null) {
      const parsed = Number(result);
      return Number.isFinite(parsed) ? parsed : null;
    }
    if (tokens.length === 0) return 0;
    try {
      return evaluateExpression(tokens, angleMode);
    } catch {
      return null;
    }
  };

  const handleInput = (value: string) => {
    if (value === "Rad" || value === "Deg") {
      setAngleMode((prev) => (prev === "deg" ? "rad" : "deg"));
      return;
    }

    if (value === "INV") {
      setInvMode((prev) => !prev);
      return;
    }

    if (value === "MC" || value === "MR" || value === "MS" || value === "M+" || value === "M−") {
      if (value === "MC") {
        setMemory(clearMemory());
        return;
      }
      if (value === "MS" || value === "M+" || value === "M−") {
        const currentValue = getCurrentValue();
        if (currentValue === null) return;
        if (value === "MS") {
          setMemory(saveMemory(currentValue));
          return;
        }
        setMemory(saveMemory(value === "M+" ? memory + currentValue : memory - currentValue));
        return;
      }
      if (memory === 0) return;
      const memoryValue = memory < 0 ? `(-${Math.abs(memory)})` : String(memory);
      const memoryToken: CalcToken = { type: "number", value: memoryValue };
      setResult(null);
      setTokens(result !== null ? [memoryToken] : [...tokens, memoryToken]);
      return;
    }

    if (value === "Ans") {
      if (lastAnswer === null) return;
      const ansValue = lastAnswer < 0 ? `(-${Math.abs(lastAnswer)})` : String(lastAnswer);
      const ansToken: CalcToken = { type: "number", value: ansValue };
      setResult(null);
      setTokens(result !== null ? [ansToken] : [...tokens, ansToken]);
      return;
    }

    const resolvedValue = invMode && INVERSE_FUNCTION_MAP[value] ? INVERSE_FUNCTION_MAP[value] : value;

    if (result !== null) {
      if (value === "C") {
        if (tokens.length > 0) triggerClear("C");
        setTokens([]);
        setResultExitSignal((tick) => tick + 1);
        return;
      }
      if (value === "CE") {
        setResultExitSignal((tick) => tick + 1);
        setResult(null);
        return;
      }
      if (value === "Backspace") {
        setResultExitSignal((tick) => tick + 1);
        setResult(null);
        return;
      }
      const continuesFromResult = CONTINUATION_INPUTS.includes(resolvedValue);
      const startingTokens = continuesFromResult ? stringToTokens(result) : [];
      setResultExitSignal((tick) => tick + 1);
      setResult(null);
      setTokens(applyCalculatorInput(startingTokens, resolvedValue).tokens);
      return;
    }

    const { tokens: nextTokens, action } = applyCalculatorInput(tokens, resolvedValue);

    if ((value === "C" || value === "CE" || value === "Backspace") && tokens.length > 0) {
      triggerClear(value);
    }

    if (action === "evaluate") {
      if (tokens.length === 0) return;
      const expressionString = tokensToExpressionString(nextTokens);
      try {
        const evaluated = String(evaluateExpression(nextTokens, angleMode));
        setTokens(nextTokens);
        setResult(evaluated);
        setLastAnswer(Number(evaluated));
        setHistory(saveHistoryEntry({ expression: expressionString, result: evaluated }));
      } catch {
        setResult("Error");
      }
      return;
    }

    setTokens(nextTokens);
  };

  const historyPanelProps = {
    entries: history,
    canAnimate: isPageRevealed,
    onClearHistory: handleClearHistory,
    onOverflowSettled: handleOverflowSettled,
  };

  return (
    <div className={styles.calculator}>
      <div className={styles.calculatorColumn}>
        <PanelCalculator
          mode={mode}
          hasHistoryButton={isNarrowViewport}
          tokens={tokens}
          result={result}
          reuseSignal={reuseSignal}
          clearSignal={clearSignal}
          clearType={clearType}
          resultExitSignal={resultExitSignal}
          onResultExitComplete={handleResultExitComplete}
          angleMode={angleMode}
          invMode={invMode}
          lastAnswer={lastAnswer}
          memory={memory}
          onModeChange={handleModeChange}
          onOpenHistory={handleOpenHistory}
          onInput={handleInput}
        />
      </div>
      {!isNarrowViewport && (
        <div className={styles.historyColumn}>
          <PanelHistory {...historyPanelProps} hasCloseButton={false} onUseValue={handleUseHistoryValue} />
        </div>
      )}
      {isNarrowViewport && isHistorySheetOpen && (
        <BottomSheet title="History" onClose={handleCloseHistorySheet}>
          {(requestClose) => (
            <PanelHistory
              {...historyPanelProps}
              hasCloseButton
              onClose={requestClose}
              onUseValue={(value) => {
                handleUseHistoryValue(value);
                requestClose();
              }}
            />
          )}
        </BottomSheet>
      )}
    </div>
  );
}
