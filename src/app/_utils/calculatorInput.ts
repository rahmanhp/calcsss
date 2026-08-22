export interface CalculatorInputResult {
  expression: string;
  action?: "evaluate";
}

const FUNCTION_VALUES = ["sin", "cos", "tan", "log", "ln"];
const BINARY_OPERATORS = ["+", "−", "×", "÷"];
const POSTFIX_OPERATORS = ["%", "!", "²"];
const NEGATIVE_PLACEHOLDER_PATTERN = /\(-\d*\.?\d*\)$/;

function insertBeforeNegativePlaceholderClose(expression: string, insertion: string): string | null {
  const hasPercent = expression.endsWith("%");
  const base = hasPercent ? expression.slice(0, -1) : expression;
  if (!NEGATIVE_PLACEHOLDER_PATTERN.test(base)) return null;
  const updated = base.slice(0, -1) + insertion + ")";
  return hasPercent ? updated + "%" : updated;
}

export function applyCalculatorInput(expression: string, value: string): CalculatorInputResult {
  switch (value) {
    case "C":
      return { expression: "" };
    case "CE":
      return { expression: removeLastToken(expression) };
    case "=":
      return { expression, action: "evaluate" };
    case "±":
      return { expression: toggleLastNumberSign(expression) };
    case "1/x":
      return { expression: wrapLastNumberInReciprocal(expression) };
    case "x²":
      return { expression: expression + "²" };
    case "x^y":
      return { expression: expression + "^" };
    case "√":
      return { expression: expression + "√(" };
    case "n!":
      return { expression: expression + "!" };
    case "EXP":
      return { expression: expression + "×10^" };
    case "%": {
      const last = expression.slice(-1);
      if (!expression || BINARY_OPERATORS.includes(last) || last === "(" || POSTFIX_OPERATORS.includes(last)) {
        return { expression };
      }
      return { expression: expression + value };
    }
    case ".": {
      const hasPercent = expression.endsWith("%");
      const base = hasPercent ? expression.slice(0, -1) : expression;
      if (NEGATIVE_PLACEHOLDER_PATTERN.test(base)) {
        const inner = base.slice(0, -1);
        const openIndex = inner.lastIndexOf("(-");
        const numberPart = inner.slice(openIndex + 2);
        if (numberPart.includes(".")) return { expression };
        const nextNumberPart = numberPart === "" ? "0." : numberPart + ".";
        const updatedBase = inner.slice(0, openIndex + 2) + nextNumberPart + ")";
        return { expression: hasPercent ? updatedBase + "%" : updatedBase };
      }
      const lastSegment = base.match(/[\d.]+$/);
      if (lastSegment && lastSegment[0].includes(".")) {
        return { expression };
      }
      const last = base.slice(-1);
      const updatedBase =
        !base || BINARY_OPERATORS.includes(last) || last === "(" ? base + "0." : base + ".";
      return { expression: hasPercent ? updatedBase + "%" : updatedBase };
    }
    default:
      if (FUNCTION_VALUES.includes(value)) {
        return { expression: expression + value + "(" };
      }
      if (BINARY_OPERATORS.includes(value) && BINARY_OPERATORS.includes(expression.slice(-1))) {
        return { expression: expression.slice(0, -1) + value };
      }
      if (/^\d$/.test(value)) {
        const inserted = insertBeforeNegativePlaceholderClose(expression, value);
        if (inserted !== null) return { expression: inserted };
        if (expression.slice(-1) === "%") {
          return { expression: expression.slice(0, -1) + value + "%" };
        }
      }
      return { expression: expression + value };
  }
}

const LAST_TOKEN_PATTERN =
  /(sin\(|cos\(|tan\(|log\(|ln\(|√\(|\(-\d*(\.\d*)?\)|\(1\/\(?-?\d+(\.\d+)?\)?\)|\d+(\.\d+)?|[+\-×÷*/^%!²()]|π|e)$/;

function removeLastToken(expression: string): string {
  const match = expression.match(LAST_TOKEN_PATTERN);
  if (!match) return expression.slice(0, -1);
  return expression.slice(0, expression.length - match[0].length);
}

const LAST_NUMBER_PATTERN = /(\(-\d+(\.\d+)?\)|-\d+(\.\d+)?|\d+(\.\d+)?|π|e)$/;

function toggleLastNumberSign(expression: string): string {
  const hasPercent = expression.endsWith("%");
  const base = hasPercent ? expression.slice(0, -1) : expression;

  if (base.endsWith("(-)")) {
    const toggled = base.slice(0, -3);
    return hasPercent ? toggled + "%" : toggled;
  }

  const match = base.match(LAST_NUMBER_PATTERN);
  if (!match) {
    const last = base.slice(-1);
    if (!base || BINARY_OPERATORS.includes(last) || last === "(") {
      const toggled = base + "(-)";
      return hasPercent ? toggled + "%" : toggled;
    }
    return expression;
  }
  const token = match[0];
  const prefix = base.slice(0, base.length - token.length);
  let toggled: string;
  if (token.startsWith("(-")) {
    toggled = token.slice(2, -1);
  } else if (token.startsWith("-")) {
    toggled = token.slice(1);
  } else {
    toggled = `(-${token})`;
  }
  const result = prefix + toggled;
  return hasPercent ? result + "%" : result;
}

function wrapLastNumberInReciprocal(expression: string): string {
  const match = expression.match(LAST_NUMBER_PATTERN);
  if (!match) return expression;
  const token = match[0];
  const prefix = expression.slice(0, expression.length - token.length);
  return `${prefix}(1/${token})`;
}
