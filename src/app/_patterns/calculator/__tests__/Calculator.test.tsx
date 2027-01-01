// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Calculator } from "@/app/_patterns/calculator";

function renderScientificCalculator() {
  return render(<Calculator mode="scientific" />);
}

function getDisplay() {
  const display = document.querySelector('[class*="display"]') as HTMLElement;
  return display;
}

function getExpressionText() {
  return getDisplay().textContent ?? "";
}

function getResultText() {
  const result = document.querySelector('[aria-live="polite"]');
  return result?.textContent ?? null;
}

function press(name: string | RegExp) {
  fireEvent.click(screen.getByRole("button", { name }));
}

describe("Calculator - memory (MC / MR / MS / M+ / M−)", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("MR and MC are disabled while memory is empty", () => {
    renderScientificCalculator();
    expect(screen.getByRole("button", { name: "MR, Memory recall" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "MC, Memory clear" })).toBeDisabled();
  });

  it("MS stores the current value and enables MR / MC", () => {
    renderScientificCalculator();
    press("8");
    press("MS, Memory store");
    expect(screen.getByRole("button", { name: "MR, Memory recall" })).not.toBeDisabled();
    expect(screen.getByRole("button", { name: "MC, Memory clear" })).not.toBeDisabled();
  });

  it("MR recalls the stored value into the expression", () => {
    renderScientificCalculator();
    press("8");
    press("MS, Memory store");
    press("C");
    press("MR, Memory recall");
    expect(getExpressionText()).toContain("8");
  });

  it("M+ adds the current value to memory, M− subtracts from it", () => {
    renderScientificCalculator();
    press("5");
    press("MS, Memory store");
    press("C");
    press("3");
    press("M+, Memory add");
    press("C");
    press("MR, Memory recall");
    expect(getExpressionText()).toContain("8");

    press("C");
    press("2");
    press("M−, Memory subtract");
    press("C");
    press("MR, Memory recall");
    expect(getExpressionText()).toContain("6");
  });

  it("MC clears the stored memory and disables MR / MC again", () => {
    renderScientificCalculator();
    press("8");
    press("MS, Memory store");
    press("MC, Memory clear");
    expect(screen.getByRole("button", { name: "MR, Memory recall" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "MC, Memory clear" })).toBeDisabled();
  });
});

describe("Calculator - Ans", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("is disabled before any evaluation has happened", () => {
    renderScientificCalculator();
    expect(screen.getByRole("button", { name: "Last answer" })).toBeDisabled();
  });

  it("recalls the last evaluated result after =", () => {
    renderScientificCalculator();
    press("2");
    press("+");
    press("3");
    press("=");
    expect(getResultText()).toBe("5");

    press("Last answer");
    expect(getExpressionText()).toContain("5");
    expect(screen.getByRole("button", { name: "Last answer" })).not.toBeDisabled();
  });
});

describe("Calculator - Deg / Rad", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("evaluates sin(90) as 1 in the default Deg mode", () => {
    renderScientificCalculator();
    press("Sine");
    press("9");
    press("0");
    press("Parentheses");
    press("=");
    expect(getResultText()).toBe("1");
  });

  it("evaluates sin(90) differently after switching to Rad", () => {
    renderScientificCalculator();
    press(/^Deg$/);
    press("Sine");
    press("9");
    press("0");
    press("Parentheses");
    press("=");
    expect(getResultText()).not.toBe("1");
  });
});

describe("Calculator - INV mode", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("toggles the trig button labels and aria-pressed state", () => {
    renderScientificCalculator();
    const invButton = screen.getByRole("button", { name: "Inverse function" });
    expect(invButton).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("button", { name: "Sine" })).toBeTruthy();

    fireEvent.click(invButton);

    expect(invButton).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Arcsine" })).toBeTruthy();
  });

  it("inserts the inverse function token (asin) once INV is active", () => {
    renderScientificCalculator();
    fireEvent.click(screen.getByRole("button", { name: "Inverse function" }));
    press("Arcsine");
    expect(getExpressionText()).toContain("asin(");
  });

  it("evaluates asin(1) as 90 in Deg mode with INV active", () => {
    renderScientificCalculator();
    fireEvent.click(screen.getByRole("button", { name: "Inverse function" }));
    press("Arcsine");
    press("1");
    press("Parentheses");
    press("=");
    expect(getResultText()).toBe("90");
  });
});

describe("Calculator - previous result is cleared when a new expression starts", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("removes the previous result after typing a new digit", async () => {
    renderScientificCalculator();
    press("5");
    press("=");
    expect(getResultText()).toBe("5");

    press("1");
    await waitFor(() => expect(getResultText()).toBeNull());
  });

  it("removes the previous result after recalling Ans", async () => {
    renderScientificCalculator();
    press("2");
    press("+");
    press("3");
    press("=");
    expect(getResultText()).toBe("5");

    press("Last answer");
    await waitFor(() => expect(getResultText()).toBeNull());
  });

  it("removes the previous result after recalling memory", async () => {
    renderScientificCalculator();
    press("4");
    press("MS, Memory store");
    press("5");
    press("=");
    expect(getResultText()).toBe("45");

    press("MR, Memory recall");
    await waitFor(() => expect(getResultText()).toBeNull());
  });

  it("removes the previous result after reusing a history value", async () => {
    render(<Calculator />);
    press("5");
    press("=");
    expect(getResultText()).toBe("5");

    fireEvent.click(screen.getAllByRole("button", { name: "Reuse this result" })[0]);
    await waitFor(() => expect(getResultText()).toBeNull());
  });
});

describe("Calculator - keyboard shortcuts while a modal is open", () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    document.querySelectorAll("dialog").forEach((dialog) => dialog.remove());
  });

  it("types digits from the keyboard when no modal is open", () => {
    render(<Calculator />);
    fireEvent.keyDown(window, { key: "7" });
    expect(getExpressionText()).toContain("7");
  });

  it("ignores calculator shortcuts while a dialog is open", () => {
    render(<Calculator />);
    const dialog = document.createElement("dialog");
    dialog.setAttribute("open", "");
    document.body.appendChild(dialog);

    fireEvent.keyDown(window, { key: "7" });
    expect(getExpressionText()).not.toContain("7");
  });
});

describe("Calculator - copy result", () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("marks only the copied result as copied, not a newer one", async () => {
    render(<Calculator />);
    press("2");
    press("+");
    press("3");
    press("=");

    fireEvent.click(screen.getByRole("button", { name: "Copy result" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument());

    press("+");
    press("1");
    press("=");
    await waitFor(() => expect(getResultText()).toBe("6"));
    expect(screen.getByRole("button", { name: "Copy result" })).toBeInTheDocument();
  });
});

describe("Calculator - legacy storage cleanup", () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it("removes keys that 2.0.0 no longer reads and keeps history and memory", () => {
    localStorage.setItem("calcsss-history-open", "true");
    localStorage.setItem("calcsss-calculator-mode", "scientific");
    localStorage.setItem("calcsss-theme", "light");
    localStorage.setItem("calcsss-last-seen-version", "1.0.1");
    localStorage.setItem("calcsss-memory", "12");
    render(<Calculator />);

    expect(localStorage.getItem("calcsss-history-open")).toBeNull();
    expect(localStorage.getItem("calcsss-calculator-mode")).toBeNull();
    expect(localStorage.getItem("calcsss-theme")).toBeNull();
    expect(localStorage.getItem("calcsss-last-seen-version")).toBeNull();
    expect(localStorage.getItem("calcsss-memory")).toBe("12");
  });
});
