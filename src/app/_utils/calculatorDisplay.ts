export type ExpressionToken = {
  text: string;
  type: "value" | "operator";
};

const OPERATOR_CHARACTERS = "+−×÷!^";

export function tokenizeForDisplay(expression: string): ExpressionToken[] {
  const tokens: ExpressionToken[] = [];
  let i = 0;

  while (i < expression.length) {
    const char = expression[i];

    if (char === "(" && expression[i + 1] === "-") {
      const closeIndex = expression.indexOf(")", i);
      if (closeIndex !== -1) {
        tokens.push({ text: expression.slice(i, closeIndex + 1), type: "value" });
        i = closeIndex + 1;
        continue;
      }
    }

    if (OPERATOR_CHARACTERS.includes(char)) {
      tokens.push({ text: char, type: "operator" });
      i++;
      continue;
    }

    let value = "";
    while (
      i < expression.length &&
      !OPERATOR_CHARACTERS.includes(expression[i]) &&
      !(expression[i] === "(" && expression[i + 1] === "-")
    ) {
      value += expression[i];
      i++;
    }
    if (value) tokens.push({ text: value, type: "value" });
  }

  return tokens;
}
