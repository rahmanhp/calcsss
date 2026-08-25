export type CalcTokenType =
  | "number"
  | "constant"
  | "operator"
  | "postfix"
  | "function"
  | "lparen"
  | "rparen";

export interface CalcToken {
  type: CalcTokenType;
  value: string;
}

const FUNCTION_NAMES = ["sin", "cos", "tan", "log", "ln", "asin", "acos", "atan", "exp", "pow10"];
const BINARY_OPERATOR_CHARACTERS = "+−×÷^";
const POSTFIX_CHARACTERS = "%!²³";

export function tokensToExpressionString(tokens: CalcToken[]): string {
  return tokens.map((token) => token.value).join("");
}

function findMatchingParen(value: string, openIndex: number): number {
  let depth = 0;
  for (let i = openIndex; i < value.length; i++) {
    if (value[i] === "(") depth++;
    if (value[i] === ")") {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

export function stringToTokens(value: string): CalcToken[] {
  const tokens: CalcToken[] = [];
  let i = 0;

  const isUnaryPosition = () => {
    const previous = tokens[tokens.length - 1];
    return !previous || previous.type === "operator" || previous.type === "lparen" || previous.type === "function";
  };

  while (i < value.length) {
    const char = value[i];

    if (char === "(" && (value[i + 1] === "-" || value.slice(i, i + 3) === "(1/")) {
      const closeIndex = findMatchingParen(value, i);
      if (closeIndex !== -1) {
        tokens.push({ type: "number", value: value.slice(i, closeIndex + 1) });
        i = closeIndex + 1;
        continue;
      }
    }

    if (char === "-" && isUnaryPosition()) {
      i++;
      let digits = "";
      while (i < value.length && /[\d.]/.test(value[i])) {
        digits += value[i];
        i++;
      }
      tokens.push({ type: "number", value: `(-${digits})` });
      continue;
    }

    if (/\d/.test(char) || char === ".") {
      let number = char;
      i++;
      while (i < value.length && /[\d.]/.test(value[i])) {
        number += value[i];
        i++;
      }
      tokens.push({ type: "number", value: number });
      continue;
    }

    if (char === "π" || char === "e") {
      tokens.push({ type: "constant", value: char });
      i++;
      continue;
    }

    if (char === "√") {
      tokens.push({ type: "function", value: "√(" });
      i += 2;
      continue;
    }

    const remaining = value.slice(i);
    const matchedFunction = FUNCTION_NAMES.find((name) => remaining.startsWith(`${name}(`));
    if (matchedFunction) {
      tokens.push({ type: "function", value: `${matchedFunction}(` });
      i += matchedFunction.length + 1;
      continue;
    }

    if (BINARY_OPERATOR_CHARACTERS.includes(char)) {
      tokens.push({ type: "operator", value: char });
      i++;
      continue;
    }
    if (POSTFIX_CHARACTERS.includes(char)) {
      tokens.push({ type: "postfix", value: char });
      i++;
      continue;
    }
    if (char === "(") {
      tokens.push({ type: "lparen", value: "(" });
      i++;
      continue;
    }
    if (char === ")") {
      tokens.push({ type: "rparen", value: ")" });
      i++;
      continue;
    }

    i++;
  }

  return tokens;
}
