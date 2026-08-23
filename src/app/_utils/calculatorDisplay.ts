import type { CalcToken } from "@/app/_utils/calculatorToken";

export type ExpressionToken = {
  text: string;
  type: "value" | "operator";
};

const OPERATOR_DISPLAY_VALUES = ["+", "−", "×", "÷", "^", "!"];

export function tokensToDisplayTokens(tokens: CalcToken[]): ExpressionToken[] {
  return tokens.map((token) => ({
    text: token.value,
    type: OPERATOR_DISPLAY_VALUES.includes(token.value) ? "operator" : "value",
  }));
}
