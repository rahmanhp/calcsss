import type { CalcToken } from "@/app/_utils/calculatorToken";

export type ExpressionToken = {
  text: string;
  type: "value" | "operator";
};

const OPERATOR_DISPLAY_VALUES = ["+", "−", "×", "÷", "!"];

function formatIntegerPart(digits: string): string {
  return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

function formatNumericLiterals(text: string): string {
  return text.replace(/\d+(\.\d*)?/g, (match) => {
    const [integerPart, decimalPart] = match.split(".");
    const formattedInteger = formatIntegerPart(integerPart);
    return decimalPart === undefined ? formattedInteger : `${formattedInteger}.${decimalPart}`;
  });
}

export function formatResultString(result: string): string {
  return /^-?\d+(\.\d+)?$/.test(result) ? formatNumericLiterals(result) : result;
}

export function tokensToDisplayTokens(tokens: CalcToken[]): ExpressionToken[] {
  return tokens.map((token) => ({
    text: token.type === "number" ? formatNumericLiterals(token.value) : token.value,
    type: OPERATOR_DISPLAY_VALUES.includes(token.value) ? "operator" : "value",
  }));
}

function trimExponent(text: string): string {
  return text.replace(/\.?0+e/, "e");
}

/**
 * Fits a result into `maxChars` characters of the display, the way phone calculators do: the full value when it
 * fits, then fewer decimals, then scientific notation. The exact value stays in history and on copy; this only
 * shapes what the display shows.
 */
export function fitResultText(result: string, maxChars: number): string {
  const formatted = formatResultString(result);
  const value = Number(result);
  if (formatted.length <= maxChars || !Number.isFinite(value)) return formatted;

  const absolute = Math.abs(value);
  const isPlainNumber = /^-?\d+(\.\d+)?$/.test(result);
  if (isPlainNumber && result.includes(".") && absolute >= 1e-3) {
    const integerLength = formatResultString(Math.trunc(value).toString()).length + (value < 0 && Math.trunc(value) === 0 ? 1 : 0);
    for (let decimals = maxChars - integerLength - 1; decimals >= 1; decimals -= 1) {
      const rounded = formatResultString(String(Number(value.toFixed(decimals))));
      if (rounded.length <= maxChars) return rounded;
    }
  }

  const exponential = trimExponent(value.toExponential(0));
  for (let digits = 15; digits >= 1; digits -= 1) {
    const candidate = trimExponent(value.toExponential(digits));
    if (candidate.length <= maxChars) return candidate;
  }
  return exponential;
}
