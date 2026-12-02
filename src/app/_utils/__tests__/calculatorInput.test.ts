import { describe, expect, it } from "vitest";
import { applyCalculatorInput } from "@/app/_utils/calculatorInput";
import type { CalcToken } from "@/app/_utils/calculatorToken";

describe("applyCalculatorInput - digit entry", () => {
  it("adds a digit to an empty expression", () => {
    expect(applyCalculatorInput([], "5").tokens).toEqual([{ type: "number", value: "5" }]);
  });

  it("appends a digit to an open plain number", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "12" }];
    expect(applyCalculatorInput(tokens, "3").tokens).toEqual([{ type: "number", value: "123" }]);
  });

  it("starts a new number token after an operator", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "1" }, { type: "operator", value: "+" }];
    expect(applyCalculatorInput(tokens, "2").tokens).toEqual([
      { type: "number", value: "1" },
      { type: "operator", value: "+" },
      { type: "number", value: "2" },
    ]);
  });

  it("inserts a digit into an open negative placeholder", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "(-)" }];
    expect(applyCalculatorInput(tokens, "7").tokens).toEqual([{ type: "number", value: "(-7)" }]);
  });

  it("inserts a digit before a trailing percent postfix", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "5" }, { type: "postfix", value: "%" }];
    expect(applyCalculatorInput(tokens, "1").tokens).toEqual([
      { type: "number", value: "51" },
      { type: "postfix", value: "%" },
    ]);
  });
});

describe("applyCalculatorInput - binary operators (+ − × ÷)", () => {
  it("appends an operator after a number", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "8" }];
    expect(applyCalculatorInput(tokens, "+").tokens).toEqual([
      { type: "number", value: "8" },
      { type: "operator", value: "+" },
    ]);
  });

  it("replaces the trailing operator instead of stacking it", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "8" }, { type: "operator", value: "+" }];
    expect(applyCalculatorInput(tokens, "×").tokens).toEqual([
      { type: "number", value: "8" },
      { type: "operator", value: "×" },
    ]);
  });
});

describe("applyCalculatorInput - clear actions (C, CE, Backspace)", () => {
  const tokens: CalcToken[] = [{ type: "number", value: "12" }, { type: "operator", value: "+" }];

  it("C clears all tokens", () => {
    expect(applyCalculatorInput(tokens, "C").tokens).toEqual([]);
  });

  it("CE removes only the last token", () => {
    expect(applyCalculatorInput(tokens, "CE").tokens).toEqual([{ type: "number", value: "12" }]);
  });

  it("Backspace removes the last character of a multi-digit number", () => {
    const digitTokens: CalcToken[] = [{ type: "number", value: "12" }];
    expect(applyCalculatorInput(digitTokens, "Backspace").tokens).toEqual([{ type: "number", value: "1" }]);
  });

  it("Backspace removes the whole token when a single digit remains", () => {
    const digitTokens: CalcToken[] = [{ type: "number", value: "1" }];
    expect(applyCalculatorInput(digitTokens, "Backspace").tokens).toEqual([]);
  });

  it("Backspace peels off a negative placeholder digit-by-digit before removing the token", () => {
    const negativeTokens: CalcToken[] = [{ type: "number", value: "(-12)" }];
    const afterOne = applyCalculatorInput(negativeTokens, "Backspace").tokens;
    expect(afterOne).toEqual([{ type: "number", value: "(-1)" }]);
    const afterTwo = applyCalculatorInput(afterOne, "Backspace").tokens;
    expect(afterTwo).toEqual([{ type: "number", value: "(-)" }]);
    const afterThree = applyCalculatorInput(afterTwo, "Backspace").tokens;
    expect(afterThree).toEqual([]);
  });
});

describe("applyCalculatorInput - equals (=)", () => {
  it("returns an evaluate action and auto-closes unbalanced parentheses", () => {
    const tokens: CalcToken[] = [{ type: "function", value: "sin(" }, { type: "number", value: "9" }];
    const result = applyCalculatorInput(tokens, "=");
    expect(result.action).toBe("evaluate");
    expect(result.tokens).toEqual([
      { type: "function", value: "sin(" },
      { type: "number", value: "9" },
      { type: "rparen", value: ")" },
    ]);
  });
});

describe("applyCalculatorInput - sign toggle (±)", () => {
  it("wraps a plain number into a negative placeholder", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "9" }];
    expect(applyCalculatorInput(tokens, "±").tokens).toEqual([{ type: "number", value: "(-9)" }]);
  });

  it("unwraps a negative number back to plain", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "(-9)" }];
    expect(applyCalculatorInput(tokens, "±").tokens).toEqual([{ type: "number", value: "9" }]);
  });

  it("removes an empty negative placeholder", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "(-)" }];
    expect(applyCalculatorInput(tokens, "±").tokens).toEqual([]);
  });

  it("starts a negative placeholder on an empty expression", () => {
    expect(applyCalculatorInput([], "±").tokens).toEqual([{ type: "number", value: "(-)" }]);
  });
});

describe("applyCalculatorInput - reciprocal (1/x)", () => {
  it("wraps the last number in a reciprocal", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "4" }];
    expect(applyCalculatorInput(tokens, "1/x").tokens).toEqual([{ type: "number", value: "(1/4)" }]);
  });

  it("wraps a constant in a reciprocal", () => {
    const tokens: CalcToken[] = [{ type: "constant", value: "π" }];
    expect(applyCalculatorInput(tokens, "1/x").tokens).toEqual([{ type: "constant", value: "(1/π)" }]);
  });
});

describe("applyCalculatorInput - postfix operators (x², x³, n!, %) with guard", () => {
  const validTokens: CalcToken[] = [{ type: "number", value: "5" }];

  it("x² appends a square postfix on a valid target", () => {
    expect(applyCalculatorInput(validTokens, "x²").tokens).toEqual([
      { type: "number", value: "5" },
      { type: "postfix", value: "²" },
    ]);
  });

  it("x³ appends a cube postfix on a valid target", () => {
    expect(applyCalculatorInput(validTokens, "x³").tokens).toEqual([
      { type: "number", value: "5" },
      { type: "postfix", value: "³" },
    ]);
  });

  it("n! appends a factorial postfix on a valid target", () => {
    expect(applyCalculatorInput(validTokens, "n!").tokens).toEqual([
      { type: "number", value: "5" },
      { type: "postfix", value: "!" },
    ]);
  });

  it("% appends a percent postfix on a valid target", () => {
    expect(applyCalculatorInput(validTokens, "%").tokens).toEqual([
      { type: "number", value: "5" },
      { type: "postfix", value: "%" },
    ]);
  });

  it("guards x² against an invalid postfix position after an operator", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "5" }, { type: "operator", value: "+" }];
    expect(applyCalculatorInput(tokens, "x²").tokens).toEqual(tokens);
  });

  it("guards n! against an invalid postfix position after an open paren", () => {
    const tokens: CalcToken[] = [{ type: "lparen", value: "(" }];
    expect(applyCalculatorInput(tokens, "n!").tokens).toEqual(tokens);
  });

  it("guards % against an invalid postfix position after a function", () => {
    const tokens: CalcToken[] = [{ type: "function", value: "sin(" }];
    expect(applyCalculatorInput(tokens, "%").tokens).toEqual(tokens);
  });

  it("guards a postfix on an empty expression", () => {
    expect(applyCalculatorInput([], "x²").tokens).toEqual([]);
  });

  it("guards a postfix directly after another postfix", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "5" }, { type: "postfix", value: "²" }];
    expect(applyCalculatorInput(tokens, "n!").tokens).toEqual(tokens);
  });
});

describe("applyCalculatorInput - power (x^y)", () => {
  it("appends a power operator on a valid target", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "2" }];
    expect(applyCalculatorInput(tokens, "x^y").tokens).toEqual([
      { type: "number", value: "2" },
      { type: "operator", value: "^" },
    ]);
  });

  it("guards x^y against an invalid postfix position", () => {
    const tokens: CalcToken[] = [{ type: "operator", value: "+" }];
    expect(applyCalculatorInput(tokens, "x^y").tokens).toEqual(tokens);
  });
});

describe("applyCalculatorInput - square root (√)", () => {
  it("appends a function token, not gated by the postfix guard", () => {
    const tokens: CalcToken[] = [{ type: "operator", value: "+" }];
    expect(applyCalculatorInput(tokens, "√").tokens).toEqual([
      { type: "operator", value: "+" },
      { type: "function", value: "√(" },
    ]);
  });
});

describe("applyCalculatorInput - decimal point (.)", () => {
  it("appends a decimal point to an open plain number", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "3" }];
    expect(applyCalculatorInput(tokens, ".").tokens).toEqual([{ type: "number", value: "3." }]);
  });

  it("ignores a second decimal point on the same number", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "3.1" }];
    expect(applyCalculatorInput(tokens, ".").tokens).toEqual(tokens);
  });

  it("starts a new 0. token after an operator", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "3" }, { type: "operator", value: "+" }];
    expect(applyCalculatorInput(tokens, ".").tokens).toEqual([
      { type: "number", value: "3" },
      { type: "operator", value: "+" },
      { type: "number", value: "0." },
    ]);
  });

  it("adds a decimal point inside an open negative placeholder", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "(-5)" }];
    expect(applyCalculatorInput(tokens, ".").tokens).toEqual([{ type: "number", value: "(-5.)" }]);
  });
});

describe("applyCalculatorInput - EXP", () => {
  it("appends the ×10^ sequence", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "5" }];
    expect(applyCalculatorInput(tokens, "EXP").tokens).toEqual([
      { type: "number", value: "5" },
      { type: "operator", value: "×" },
      { type: "number", value: "10" },
      { type: "operator", value: "^" },
    ]);
  });
});

describe("applyCalculatorInput - parentheses", () => {
  it("appends an lparen token", () => {
    expect(applyCalculatorInput([], "(").tokens).toEqual([{ type: "lparen", value: "(" }]);
  });

  it("appends an rparen token", () => {
    const tokens: CalcToken[] = [{ type: "lparen", value: "(" }, { type: "number", value: "1" }];
    expect(applyCalculatorInput(tokens, ")").tokens).toEqual([
      { type: "lparen", value: "(" },
      { type: "number", value: "1" },
      { type: "rparen", value: ")" },
    ]);
  });
});

describe("applyCalculatorInput - constants (π, e)", () => {
  it("appends π as a constant token", () => {
    expect(applyCalculatorInput([], "π").tokens).toEqual([{ type: "constant", value: "π" }]);
  });

  it("appends e as a constant token", () => {
    expect(applyCalculatorInput([], "e").tokens).toEqual([{ type: "constant", value: "e" }]);
  });
});

describe("applyCalculatorInput - scientific function tokens (sin/cos/tan/log/ln/asin/acos/atan/exp/pow10)", () => {
  it.each(["sin", "cos", "tan", "log", "ln", "asin", "acos", "atan", "exp", "pow10"])(
    "appends %s as a function-open token",
    (fn) => {
      expect(applyCalculatorInput([], fn).tokens).toEqual([{ type: "function", value: `${fn}(` }]);
    },
  );
});

describe("applyCalculatorInput - unrecognized input", () => {
  it("returns tokens unchanged for an unknown value", () => {
    const tokens: CalcToken[] = [{ type: "number", value: "1" }];
    expect(applyCalculatorInput(tokens, "unknown-key").tokens).toEqual(tokens);
  });
});

describe("applyCalculatorInput - smart parentheses key", () => {
  it("opens a bracket at the start or after an operator", () => {
    expect(applyCalculatorInput([], "()").tokens).toEqual([{ type: "lparen", value: "(" }]);
    const afterOperator = applyCalculatorInput([{ type: "number", value: "2" }, { type: "operator", value: "×" }], "()");
    expect(afterOperator.tokens.at(-1)).toEqual({ type: "lparen", value: "(" });
  });

  it("closes an open bracket after a number", () => {
    const open = [
      { type: "lparen", value: "(" },
      { type: "number", value: "3" },
    ] as Parameters<typeof applyCalculatorInput>[0];
    expect(applyCalculatorInput(open, "()").tokens.at(-1)).toEqual({ type: "rparen", value: ")" });
  });

  it("closes a function bracket after a number", () => {
    const fn = [
      { type: "function", value: "sin(" },
      { type: "number", value: "90" },
    ] as Parameters<typeof applyCalculatorInput>[0];
    expect(applyCalculatorInput(fn, "()").tokens.at(-1)).toEqual({ type: "rparen", value: ")" });
  });

  it("opens a new bracket when everything is already closed (implicit multiply is left to the engine)", () => {
    const closed = [{ type: "number", value: "3" }] as Parameters<typeof applyCalculatorInput>[0];
    expect(applyCalculatorInput(closed, "()").tokens.at(-1)).toEqual({ type: "lparen", value: "(" });
  });
});
