import type { CalcToken } from "@/app/_utils/calculatorToken";

export type AngleMode = "deg" | "rad";

type TokenType =
  | "number"
  | "constant"
  | "plus"
  | "minus"
  | "multiply"
  | "divide"
  | "power"
  | "percent"
  | "factorial"
  | "square"
  | "cube"
  | "lparen"
  | "rparen"
  | "function";

interface Token {
  type: TokenType;
  value: string;
}

const FUNCTION_NAMES = ["sin", "cos", "tan", "log", "ln", "asin", "acos", "atan", "exp", "pow10"] as const;
type FunctionName = (typeof FUNCTION_NAMES)[number] | "sqrt";

function tokenize(expression: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expression.length) {
    const char = expression[i];

    if (char === " ") {
      i++;
      continue;
    }

    if (/\d|\./.test(char)) {
      let number = char;
      i++;
      while (i < expression.length && /[\d.]/.test(expression[i])) {
        number += expression[i];
        i++;
      }
      tokens.push({ type: "number", value: number });
      continue;
    }

    if (char === "π") {
      tokens.push({ type: "constant", value: "pi" });
      i++;
      continue;
    }

    if (char === "e") {
      tokens.push({ type: "constant", value: "e" });
      i++;
      continue;
    }

    if (char === "√") {
      tokens.push({ type: "function", value: "sqrt" });
      i++;
      continue;
    }

    const remaining = expression.slice(i);
    const matchedFunction = FUNCTION_NAMES.find((name) => remaining.startsWith(name));
    if (matchedFunction) {
      tokens.push({ type: "function", value: matchedFunction });
      i += matchedFunction.length;
      continue;
    }

    if (char === "+") {
      tokens.push({ type: "plus", value: char });
      i++;
      continue;
    }
    if (char === "-" || char === "−") {
      tokens.push({ type: "minus", value: "-" });
      i++;
      continue;
    }
    if (char === "*" || char === "×") {
      tokens.push({ type: "multiply", value: "*" });
      i++;
      continue;
    }
    if (char === "/" || char === "÷") {
      tokens.push({ type: "divide", value: "/" });
      i++;
      continue;
    }
    if (char === "^") {
      tokens.push({ type: "power", value: "^" });
      i++;
      continue;
    }
    if (char === "%") {
      tokens.push({ type: "percent", value: "%" });
      i++;
      continue;
    }
    if (char === "!") {
      tokens.push({ type: "factorial", value: "!" });
      i++;
      continue;
    }
    if (char === "²") {
      tokens.push({ type: "square", value: "²" });
      i++;
      continue;
    }
    if (char === "³") {
      tokens.push({ type: "cube", value: "³" });
      i++;
      continue;
    }
    if (char === "(") {
      tokens.push({ type: "lparen", value: char });
      i++;
      continue;
    }
    if (char === ")") {
      tokens.push({ type: "rparen", value: char });
      i++;
      continue;
    }

    throw new Error(`Unexpected character: ${char}`);
  }

  return tokens;
}

const OPERATOR_TOKEN_MAP: Record<string, Token> = {
  "+": { type: "plus", value: "+" },
  "−": { type: "minus", value: "-" },
  "×": { type: "multiply", value: "*" },
  "÷": { type: "divide", value: "/" },
  "^": { type: "power", value: "^" },
};

const POSTFIX_TOKEN_MAP: Record<string, Token> = {
  "%": { type: "percent", value: "%" },
  "!": { type: "factorial", value: "!" },
  "²": { type: "square", value: "²" },
  "³": { type: "cube", value: "³" },
};

function fromCalcTokens(calcTokens: CalcToken[]): Token[] {
  const tokens: Token[] = [];
  for (const calcToken of calcTokens) {
    switch (calcToken.type) {
      case "number":
        if (calcToken.value.startsWith("(")) {
          tokens.push(...tokenize(calcToken.value));
        } else {
          tokens.push({ type: "number", value: calcToken.value });
        }
        break;
      case "constant":
        tokens.push({ type: "constant", value: calcToken.value === "π" ? "pi" : "e" });
        break;
      case "operator":
        tokens.push(OPERATOR_TOKEN_MAP[calcToken.value]);
        break;
      case "postfix":
        tokens.push(POSTFIX_TOKEN_MAP[calcToken.value]);
        break;
      case "function": {
        const name = calcToken.value.slice(0, -1);
        tokens.push({ type: "function", value: name === "√" ? "sqrt" : name });
        tokens.push({ type: "lparen", value: "(" });
        break;
      }
      case "lparen":
        tokens.push({ type: "lparen", value: "(" });
        break;
      case "rparen":
        tokens.push({ type: "rparen", value: ")" });
        break;
    }
  }
  return tokens;
}

class Parser {
  private tokens: Token[];
  private position = 0;
  private angleMode: AngleMode;

  constructor(tokens: Token[], angleMode: AngleMode) {
    this.tokens = tokens;
    this.angleMode = angleMode;
  }

  private peek(): Token | undefined {
    return this.tokens[this.position];
  }

  private consume(): Token {
    const token = this.tokens[this.position];
    if (!token) throw new Error("Unexpected end of expression");
    this.position++;
    return token;
  }

  parse(): number {
    const result = this.parseExpression();
    if (this.position < this.tokens.length) {
      throw new Error("Unexpected token");
    }
    return result;
  }

  private parseExpression(): number {
    let value = this.parseTerm();
    while (this.peek()?.type === "plus" || this.peek()?.type === "minus") {
      const operator = this.consume();
      const rightStartPosition = this.position;
      const right = this.parseTerm();
      const isRelativePercent =
        this.position - 1 >= rightStartPosition &&
        this.tokens[this.position - 1]?.type === "percent";
      const effectiveRight = isRelativePercent ? value * right : right;
      value = operator.type === "plus" ? value + effectiveRight : value - effectiveRight;
    }
    return value;
  }

  private parseTerm(): number {
    let value = this.parsePower();
    while (this.peek()?.type === "multiply" || this.peek()?.type === "divide") {
      const operator = this.consume();
      const right = this.parsePower();
      if (operator.type === "divide") {
        if (right === 0) throw new Error("Division by zero");
        value = value / right;
      } else {
        value = value * right;
      }
    }
    return value;
  }

  private parsePower(): number {
    const base = this.parseUnary();
    if (this.peek()?.type === "power") {
      this.consume();
      const exponent = this.parsePower();
      return Math.pow(base, exponent);
    }
    return base;
  }

  private parseUnary(): number {
    if (this.peek()?.type === "minus") {
      this.consume();
      return -this.parseUnary();
    }
    if (this.peek()?.type === "plus") {
      this.consume();
      return this.parseUnary();
    }
    return this.parsePostfix();
  }

  private parsePostfix(): number {
    let value = this.parsePrimary();
    while (
      this.peek()?.type === "factorial" ||
      this.peek()?.type === "percent" ||
      this.peek()?.type === "square" ||
      this.peek()?.type === "cube"
    ) {
      const operator = this.consume();
      if (operator.type === "factorial") {
        value = factorial(value);
      } else if (operator.type === "percent") {
        value = value / 100;
      } else if (operator.type === "square") {
        value = Math.pow(value, 2);
      } else {
        value = Math.pow(value, 3);
      }
    }
    return value;
  }

  private parsePrimary(): number {
    const token = this.peek();
    if (!token) throw new Error("Unexpected end of expression");

    if (token.type === "number") {
      this.consume();
      return parseFloat(token.value);
    }

    if (token.type === "constant") {
      this.consume();
      return token.value === "pi" ? Math.PI : Math.E;
    }

    if (token.type === "lparen") {
      this.consume();
      const value = this.parseExpression();
      if (this.peek()?.type !== "rparen") throw new Error("Missing closing parenthesis");
      this.consume();
      return value;
    }

    if (token.type === "function") {
      this.consume();
      if (this.peek()?.type !== "lparen") throw new Error(`Expected "(" after ${token.value}`);
      this.consume();
      const argument = this.parseExpression();
      if (this.peek()?.type !== "rparen") throw new Error("Missing closing parenthesis");
      this.consume();
      return applyFunction(token.value as FunctionName, argument, this.angleMode);
    }

    throw new Error(`Unexpected token: ${token.value}`);
  }
}

function applyFunction(name: FunctionName, argument: number, angleMode: AngleMode): number {
  const toRadians = (value: number) => (angleMode === "deg" ? (value * Math.PI) / 180 : value);
  const toAngleMode = (radians: number) => (angleMode === "deg" ? (radians * 180) / Math.PI : radians);

  switch (name) {
    case "sin":
      return Math.sin(toRadians(argument));
    case "cos":
      return Math.cos(toRadians(argument));
    case "tan":
      return Math.tan(toRadians(argument));
    case "log":
      return Math.log10(argument);
    case "ln":
      return Math.log(argument);
    case "sqrt":
      return Math.sqrt(argument);
    case "asin":
      return toAngleMode(Math.asin(argument));
    case "acos":
      return toAngleMode(Math.acos(argument));
    case "atan":
      return toAngleMode(Math.atan(argument));
    case "exp":
      return Math.exp(argument);
    case "pow10":
      return Math.pow(10, argument);
  }
}

function factorial(value: number): number {
  if (value < 0 || !Number.isInteger(value)) {
    throw new Error("Factorial requires a non-negative integer");
  }
  let result = 1;
  for (let i = 2; i <= value; i++) result *= i;
  return result;
}

export function evaluateExpression(input: string | CalcToken[], angleMode: AngleMode = "deg"): number {
  if (typeof input === "string" && !input.trim()) return 0;
  if (Array.isArray(input) && input.length === 0) return 0;
  const tokens = typeof input === "string" ? tokenize(input) : fromCalcTokens(input);
  const parser = new Parser(tokens, angleMode);
  const result = parser.parse();
  if (!Number.isFinite(result)) throw new Error("Result is not a finite number");
  return roundFloatingPoint(result);
}

function roundFloatingPoint(value: number): number {
  return Math.round((value + Number.EPSILON) * 1e12) / 1e12;
}
