import type { CalcToken } from "@/app/_utils/calculatorToken";

export interface CalculatorInputResult {
  tokens: CalcToken[];
  action?: "evaluate";
}

const FUNCTION_VALUES = ["sin", "cos", "tan", "log", "ln", "asin", "acos", "atan", "exp", "pow10"];
const BINARY_OPERATOR_VALUES = ["+", "−", "×", "÷"];
const NEGATIVE_PLACEHOLDER_PATTERN = /^\(-\d*\.?\d*\)$/;
const OPEN_PLAIN_NUMBER_PATTERN = /^\d*\.?\d*$/;
const WRAPPABLE_NUMBER_PATTERN = /^\d*\.?\d*$|^\(-\d*\.?\d*\)$/;

function replaceTokenAt(tokens: CalcToken[], index: number, token: CalcToken): CalcToken[] {
  const next = [...tokens];
  next[index] = token;
  return next;
}

function removeTokenAt(tokens: CalcToken[], index: number): CalcToken[] {
  return [...tokens.slice(0, index), ...tokens.slice(index + 1)];
}

function isOpenPlainNumber(token: CalcToken | undefined): boolean {
  return !!token && token.type === "number" && OPEN_PLAIN_NUMBER_PATTERN.test(token.value);
}

function isInvalidPostfixPosition(tokens: CalcToken[]): boolean {
  const last = tokens[tokens.length - 1];
  if (!last) return true;
  return last.type === "operator" || last.type === "lparen" || last.type === "function" || last.type === "postfix";
}

function splitTrailingPercent(tokens: CalcToken[]): { targetIndex: number; hasPercent: boolean } {
  const last = tokens[tokens.length - 1];
  const hasPercent = last?.type === "postfix" && last.value === "%";
  return { targetIndex: hasPercent ? tokens.length - 2 : tokens.length - 1, hasPercent };
}

function insertBeforeTrailingPercent(tokens: CalcToken[], hasPercent: boolean, token: CalcToken): CalcToken[] {
  if (!hasPercent) return [...tokens, token];
  return [...tokens.slice(0, tokens.length - 1), token, tokens[tokens.length - 1]];
}

function closeUnbalancedParens(tokens: CalcToken[]): CalcToken[] {
  const opens = tokens.filter((token) => token.type === "function" || token.type === "lparen").length;
  const closes = tokens.filter((token) => token.type === "rparen").length;
  const missing = opens - closes;
  if (missing <= 0) return tokens;
  const closingTokens: CalcToken[] = Array.from({ length: missing }, () => ({ type: "rparen", value: ")" }));
  return [...tokens, ...closingTokens];
}

function insertDigitIntoOpenNegativePlaceholder(tokens: CalcToken[], digit: string): CalcToken[] | null {
  const { targetIndex } = splitTrailingPercent(tokens);
  const target = tokens[targetIndex];
  if (!target || target.type !== "number" || !NEGATIVE_PLACEHOLDER_PATTERN.test(target.value)) return null;
  const inner = target.value.slice(2, -1);
  return replaceTokenAt(tokens, targetIndex, { ...target, value: `(-${inner}${digit})` });
}

function insertDecimalPoint(tokens: CalcToken[]): CalcToken[] {
  const { targetIndex, hasPercent } = splitTrailingPercent(tokens);
  const target = tokens[targetIndex];

  if (target?.type === "number" && NEGATIVE_PLACEHOLDER_PATTERN.test(target.value)) {
    const inner = target.value.slice(2, -1);
    if (inner.includes(".")) return tokens;
    const nextInner = inner === "" ? "0." : `${inner}.`;
    return replaceTokenAt(tokens, targetIndex, { ...target, value: `(-${nextInner})` });
  }

  if (isOpenPlainNumber(target)) {
    if (target!.value.includes(".")) return tokens;
    return replaceTokenAt(tokens, targetIndex, { ...target!, value: `${target!.value}.` });
  }

  return insertBeforeTrailingPercent(tokens, hasPercent, { type: "number", value: "0." });
}

function toggleLastNumberSign(tokens: CalcToken[]): CalcToken[] {
  const { targetIndex, hasPercent } = splitTrailingPercent(tokens);
  const target = tokens[targetIndex];

  if (target?.type === "number" && target.value === "(-)") {
    return removeTokenAt(tokens, targetIndex);
  }

  if (!target || (target.type !== "number" && target.type !== "constant")) {
    const canStartNegative = !target || target.type === "operator" || target.type === "lparen" || target.type === "function";
    if (!canStartNegative) return tokens;
    return insertBeforeTrailingPercent(tokens, hasPercent, { type: "number", value: "(-)" });
  }

  let toggledValue: string;
  if (target.value.startsWith("(-")) {
    toggledValue = target.value.slice(2, -1);
  } else if (target.value.startsWith("-")) {
    toggledValue = target.value.slice(1);
  } else {
    toggledValue = `(-${target.value})`;
  }

  return replaceTokenAt(tokens, targetIndex, { ...target, value: toggledValue });
}

function wrapLastNumberInReciprocal(tokens: CalcToken[]): CalcToken[] {
  const { targetIndex } = splitTrailingPercent(tokens);
  const target = tokens[targetIndex];
  if (!target) return tokens;
  const isWrappable = target.type === "constant" || (target.type === "number" && WRAPPABLE_NUMBER_PATTERN.test(target.value));
  if (!isWrappable) return tokens;
  return replaceTokenAt(tokens, targetIndex, { ...target, value: `(1/${target.value})` });
}

function removeLastCharacter(tokens: CalcToken[]): CalcToken[] {
  const lastIndex = tokens.length - 1;
  const last = tokens[lastIndex];
  if (!last) return tokens;

  if (last.type === "number") {
    if (NEGATIVE_PLACEHOLDER_PATTERN.test(last.value) || last.value === "(-)") {
      const inner = last.value.slice(2, -1);
      if (inner.length === 0) return removeTokenAt(tokens, lastIndex);
      return replaceTokenAt(tokens, lastIndex, { ...last, value: `(-${inner.slice(0, -1)})` });
    }
    if (OPEN_PLAIN_NUMBER_PATTERN.test(last.value)) {
      if (last.value.length <= 1) return removeTokenAt(tokens, lastIndex);
      return replaceTokenAt(tokens, lastIndex, { ...last, value: last.value.slice(0, -1) });
    }
  }

  return removeTokenAt(tokens, lastIndex);
}

export function applyCalculatorInput(tokens: CalcToken[], value: string): CalculatorInputResult {
  switch (value) {
    case "C":
      return { tokens: [] };
    case "CE":
      return { tokens: tokens.slice(0, -1) };
    case "Backspace":
      return { tokens: removeLastCharacter(tokens) };
    case "=":
      return { tokens: closeUnbalancedParens(tokens), action: "evaluate" };
    case "±":
      return { tokens: toggleLastNumberSign(tokens) };
    case "1/x":
      return { tokens: wrapLastNumberInReciprocal(tokens) };
    case "x²": {
      if (isInvalidPostfixPosition(tokens)) return { tokens };
      return { tokens: [...tokens, { type: "postfix", value: "²" }] };
    }
    case "x³": {
      if (isInvalidPostfixPosition(tokens)) return { tokens };
      return { tokens: [...tokens, { type: "postfix", value: "³" }] };
    }
    case "x^y": {
      if (isInvalidPostfixPosition(tokens)) return { tokens };
      return { tokens: [...tokens, { type: "operator", value: "^" }] };
    }
    case "√":
      return { tokens: [...tokens, { type: "function", value: "√(" }] };
    case "n!": {
      if (isInvalidPostfixPosition(tokens)) return { tokens };
      return { tokens: [...tokens, { type: "postfix", value: "!" }] };
    }
    case "EXP":
      return {
        tokens: [
          ...tokens,
          { type: "operator", value: "×" },
          { type: "number", value: "10" },
          { type: "operator", value: "^" },
        ],
      };
    case "%": {
      if (isInvalidPostfixPosition(tokens)) return { tokens };
      return { tokens: [...tokens, { type: "postfix", value: "%" }] };
    }
    case ".":
      return { tokens: insertDecimalPoint(tokens) };
    default:
      if (FUNCTION_VALUES.includes(value)) {
        return { tokens: [...tokens, { type: "function", value: `${value}(` }] };
      }

      if (BINARY_OPERATOR_VALUES.includes(value)) {
        const last = tokens[tokens.length - 1];
        if (last?.type === "operator" && BINARY_OPERATOR_VALUES.includes(last.value)) {
          return { tokens: replaceTokenAt(tokens, tokens.length - 1, { type: "operator", value }) };
        }
        return { tokens: [...tokens, { type: "operator", value }] };
      }

      if (/^\d$/.test(value)) {
        const insertedIntoPlaceholder = insertDigitIntoOpenNegativePlaceholder(tokens, value);
        if (insertedIntoPlaceholder) return { tokens: insertedIntoPlaceholder };

        const { targetIndex, hasPercent } = splitTrailingPercent(tokens);
        const target = tokens[targetIndex];
        if (isOpenPlainNumber(target)) {
          const nextValue = target!.value === "0" ? value : target!.value + value;
          return { tokens: replaceTokenAt(tokens, targetIndex, { ...target!, value: nextValue }) };
        }
        return { tokens: insertBeforeTrailingPercent(tokens, hasPercent, { type: "number", value }) };
      }

      if (value === "()") {
        const opens = tokens.filter((token) => token.type === "function" || token.type === "lparen").length;
        const closes = tokens.filter((token) => token.type === "rparen").length;
        const last = tokens[tokens.length - 1];
        const canClose =
          opens > closes &&
          !!last &&
          (last.type === "number" || last.type === "constant" || last.type === "rparen" || last.type === "postfix");
        return canClose
          ? { tokens: [...tokens, { type: "rparen", value: ")" }] }
          : { tokens: [...tokens, { type: "lparen", value: "(" }] };
      }
      if (value === "(") return { tokens: [...tokens, { type: "lparen", value: "(" }] };
      if (value === ")") return { tokens: [...tokens, { type: "rparen", value: ")" }] };
      if (value === "π" || value === "e") return { tokens: [...tokens, { type: "constant", value }] };

      return { tokens };
  }
}
