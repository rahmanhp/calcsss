import { describe, expect, it } from "vitest";
import { evaluateExpression } from "@/app/_utils/calculatorEngine";
import { stringToTokens } from "@/app/_utils/calculatorToken";

describe("evaluateExpression - basic arithmetic & precedence", () => {
  it("adds two numbers", () => {
    expect(evaluateExpression("2+3")).toBe(5);
  });

  it("subtracts two numbers", () => {
    expect(evaluateExpression("10-4")).toBe(6);
  });

  it("multiplies two numbers", () => {
    expect(evaluateExpression("6×7")).toBe(42);
  });

  it("divides two numbers", () => {
    expect(evaluateExpression("20÷4")).toBe(5);
  });

  it("prioritizes × and ÷ over + and −", () => {
    expect(evaluateExpression("2+3×4")).toBe(14);
    expect(evaluateExpression("10-6÷2")).toBe(7);
  });

  it("returns 0 for an empty string", () => {
    expect(evaluateExpression("")).toBe(0);
  });
});

describe("evaluateExpression - nested parentheses", () => {
  it("evaluates nested parentheses correctly", () => {
    expect(evaluateExpression("(2+3)×(4-1)")).toBe(15);
  });

  it("evaluates parentheses nested within parentheses", () => {
    expect(evaluateExpression("((2+3)×2)+1")).toBe(11);
  });
});

describe("evaluateExpression - power, factorial, square, percent", () => {
  it("evaluates exponentiation", () => {
    expect(evaluateExpression("2^10")).toBe(1024);
  });

  it("evaluates factorial", () => {
    expect(evaluateExpression("5!")).toBe(120);
  });

  it("evaluates square", () => {
    expect(evaluateExpression("6²")).toBe(36);
  });

  it("treats standalone percent as absolute", () => {
    expect(evaluateExpression("50%")).toBe(0.5);
  });

  it("treats percent after + or − as relative", () => {
    expect(evaluateExpression("200+10%")).toBe(220);
    expect(evaluateExpression("200-10%")).toBe(180);
  });

  it("throws for factorial of a negative number", () => {
    expect(() => evaluateExpression("(-5)!")).toThrow();
  });

  it("throws for factorial of a non-integer", () => {
    expect(() => evaluateExpression("2.5!")).toThrow();
  });
});

describe("evaluateExpression - trigonometric & log functions", () => {
  it("evaluates sin in deg mode", () => {
    expect(evaluateExpression("sin(90)", "deg")).toBe(1);
  });

  it("evaluates sin in rad mode", () => {
    expect(evaluateExpression("sin(0)", "rad")).toBe(0);
  });

  it("evaluates cos in deg mode", () => {
    expect(evaluateExpression("cos(0)", "deg")).toBe(1);
  });

  it("evaluates base-10 log", () => {
    expect(evaluateExpression("log(100)")).toBe(2);
  });

  it("evaluates natural log", () => {
    expect(evaluateExpression("ln(1)")).toBe(0);
  });

  it("evaluates square root", () => {
    expect(evaluateExpression("√(16)")).toBe(4);
  });
});

describe("evaluateExpression - constants", () => {
  it("evaluates the pi constant", () => {
    expect(evaluateExpression("π")).toBeCloseTo(Math.PI, 10);
  });

  it("evaluates the e constant", () => {
    expect(evaluateExpression("e")).toBeCloseTo(Math.E, 10);
  });
});

describe("evaluateExpression - error cases", () => {
  it("throws on division by zero", () => {
    expect(() => evaluateExpression("5÷0")).toThrow("Division by zero");
  });

  it("throws on unbalanced parentheses", () => {
    expect(() => evaluateExpression("(2+3")).toThrow();
  });
});

describe("evaluateExpression - overload equivalence (string vs CalcToken[])", () => {
  const cases = [
    "2+3×4",
    "(2+3)×(4−1)",
    "2^10",
    "5!",
    "6²",
    "200+10%",
    "sin(90)",
    "log(100)",
    "√(16)",
    "π",
  ];

  it.each(cases)("string and token array results match for: %s", (expr) => {
    const fromString = evaluateExpression(expr);
    const fromTokens = evaluateExpression(stringToTokens(expr));
    expect(fromTokens).toBe(fromString);
  });
});
