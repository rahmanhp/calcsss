import type { CalcToken } from "@/app/_utils/calculatorToken";

export type ExpressionToken = {
  text: string;
  type: "value" | "operator";
};

const OPERATOR_DISPLAY_VALUES = ["+", "−", "×", "÷", "^", "!"];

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
