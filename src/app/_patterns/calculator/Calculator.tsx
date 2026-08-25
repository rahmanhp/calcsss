"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useIsNarrowViewport } from "@/app/_hooks/useIsNarrowViewport";
import { evaluateExpression, type AngleMode } from "@/app/_utils/calculatorEngine";
import { clearHistory, HISTORY_LIMIT, loadHistory, saveHistoryEntry, type HistoryEntry } from "@/app/_utils/calculatorHistory";
import { applyCalculatorInput } from "@/app/_utils/calculatorInput";
import { clearMemory, loadMemory, saveMemory } from "@/app/_utils/calculatorMemory";
import { stringToTokens, tokensToExpressionString, type CalcToken } from "@/app/_utils/calculatorToken";
import { PanelCalculator, PanelHistory, type CalculatorMode } from "@/app/_components/panel";
import styles from "./Calculator.module.css";

const CALCULATOR_MODE_KEY = "calcsss-calculator-mode";
const HISTORY_OPEN_KEY = "calcsss-history-open";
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
  const [isHistoryOpen, setIsHistoryOpen] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(HISTORY_OPEN_KEY) === "true";
  });
  const [tokens, setTokens] = useState<CalcToken[]>([]);
  const [result, setResult] = useState<string | null>(null);
  const [angleMode, setAngleMode] = useState<AngleMode>("deg");
  const [invMode, setInvMode] = useState(false);
  const [lastAnswer, setLastAnswer] = useState<number | null>(null);
  const [memory, setMemory] = useState<number>(0);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [calculatorHeight, setCalculatorHeight] = useState<number | null>(null);
  const [reuseSignal, setReuseSignal] = useState(0);
  const [clearSignal, setClearSignal] = useState(0);
  const [clearType, setClearType] = useState<"C" | "CE" | "Backspace" | null>(null);
  const [resultExitSignal, setResultExitSignal] = useState(0);

  const triggerClear = (type: "C" | "CE" | "Backspace") => {
    setClearType(type);
    setClearSignal((tick) => tick + 1);
  };
  const handleResultExitComplete = () => setResult(null);
  const calculatorPanelRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const pendingScrollToHistoryRef = useRef(false);
  const isNarrowViewport = useIsNarrowViewport();

  useEffect(() => {
    setHistory(loadHistory());
    setMemory(loadMemory());
  }, []);

  useLayoutEffect(() => {
    scrollContainerRef.current?.scrollTo({ left: 0 });
  }, []);

  useLayoutEffect(() => {
    onReady?.();
  }, [onReady]);

  useLayoutEffect(() => {
    const node = calculatorPanelRef.current;
    if (!node) return;
    setCalculatorHeight(node.offsetHeight);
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

  const scrollToCalculator = () => {
    scrollContainerRef.current?.scrollTo({ left: 0, behavior: "smooth" });
  };
  const scrollToHistoryPanel = () => {
    const node = scrollContainerRef.current;
    if (!node) return;
    node.scrollTo({ left: node.scrollWidth, behavior: "smooth" });
  };

  const handleToggleHistory = () => {
    if (isNarrowViewport) {
      if (!isHistoryOpen) {
        pendingScrollToHistoryRef.current = true;
        setIsHistoryOpen(true);
        localStorage.setItem(HISTORY_OPEN_KEY, "true");
        return;
      }
      scrollToHistoryPanel();
      return;
    }
    setIsHistoryOpen((prev) => {
      const next = !prev;
      localStorage.setItem(HISTORY_OPEN_KEY, String(next));
      return next;
    });
  };
  const handleCloseHistory = () => {
    setIsHistoryOpen(false);
    localStorage.setItem(HISTORY_OPEN_KEY, "false");
    scrollContainerRef.current?.scrollTo({ left: 0 });
  };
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
    if (isNarrowViewport && isHistoryOpen) {
      scrollToCalculator();
    }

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

  useEffect(() => {
    if (!pendingScrollToHistoryRef.current || !isHistoryOpen) return;
    pendingScrollToHistoryRef.current = false;
    requestAnimationFrame(scrollToHistoryPanel);
  }, [isHistoryOpen]);

  return (
    <div
      className={styles.calculator}
      ref={scrollContainerRef}
      aria-label="Calculator and history, scroll to switch panels"
      tabIndex={isNarrowViewport ? 0 : undefined}
    >
      <div ref={calculatorPanelRef}>
        <PanelCalculator
          mode={mode}
          isHistoryOpen={isHistoryOpen}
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
          onToggleHistory={handleToggleHistory}
          onInput={handleInput}
        />
      </div>
      {isHistoryOpen && (
        <PanelHistory
          entries={history}
          maxHeight={calculatorHeight}
          canAnimate={isPageRevealed}
          onClose={handleCloseHistory}
          onClearHistory={handleClearHistory}
          onUseValue={handleUseHistoryValue}
          onOverflowSettled={handleOverflowSettled}
          onScrollToCalculator={scrollToCalculator}
        />
      )}
    </div>
  );
}
