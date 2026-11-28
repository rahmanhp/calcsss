// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PanelHistory } from "@/app/_components/panel/PanelHistory";
import type { HistoryEntry } from "@/app/_utils/calculatorHistory";

function buildEntries(count: number): HistoryEntry[] {
  return Array.from({ length: count }, (_, index) => ({
    id: `entry-${index}`,
    expression: `${index}+${index}`,
    result: `${index * 2}`,
    timestamp: Date.now() - index * 1000,
  }));
}

function renderPanel(entries: HistoryEntry[], overrides: Partial<React.ComponentProps<typeof PanelHistory>> = {}) {
  const onUseValue = vi.fn();
  render(
    <PanelHistory
      entries={entries}
      canAnimate={false}
      onClose={() => {}}
      onClearHistory={() => {}}
      onUseValue={onUseValue}
      onOverflowSettled={() => {}}
      {...overrides}
    />
  );
  return { onUseValue };
}

afterEach(() => {
  cleanup();
});

describe("PanelHistory - HistoryEntryRow", () => {
  it("calls onUseValue with the expression when the expression row is clicked", () => {
    const entries = buildEntries(1);
    const { onUseValue } = renderPanel(entries);

    fireEvent.click(screen.getByRole("button", { name: "Reuse this expression" }));
    expect(onUseValue).toHaveBeenCalledWith("0+0");
  });

  it("calls onUseValue with the result when the result row is clicked", () => {
    const entries = buildEntries(1);
    const { onUseValue } = renderPanel(entries);

    fireEvent.click(screen.getByRole("button", { name: "Reuse this result" }));
    expect(onUseValue).toHaveBeenCalledWith("0");
  });

  it("supports keyboard activation (Enter / Space) same as click", () => {
    const entries = buildEntries(1);
    const { onUseValue } = renderPanel(entries);

    const expressionRow = screen.getByRole("button", { name: "Reuse this expression" });
    fireEvent.keyDown(expressionRow, { key: "Enter" });
    fireEvent.keyDown(expressionRow, { key: " " });

    expect(onUseValue).toHaveBeenCalledTimes(2);
  });

  it("tracks pressed state independently per entry via pointer events (no stuck state)", () => {
    const entries = buildEntries(2);
    renderPanel(entries);

    const rows = screen.getAllByRole("button", { name: "Reuse this expression" });
    const [firstRow, secondRow] = rows;

    fireEvent.pointerDown(firstRow);
    expect(firstRow).toHaveAttribute("data-pressed", "true");
    expect(secondRow).toHaveAttribute("data-pressed", "false");

    fireEvent.pointerUp(firstRow);
    expect(firstRow).toHaveAttribute("data-pressed", "false");
  });

  it("resets pressed state on pointer leave/cancel, avoiding stuck :active state", () => {
    const entries = buildEntries(1);
    renderPanel(entries);

    const resultRow = screen.getByRole("button", { name: "Reuse this result" });

    fireEvent.pointerDown(resultRow);
    expect(resultRow).toHaveAttribute("data-pressed", "true");

    fireEvent.pointerLeave(resultRow);
    expect(resultRow).toHaveAttribute("data-pressed", "false");

    fireEvent.pointerDown(resultRow);
    fireEvent.pointerCancel(resultRow);
    expect(resultRow).toHaveAttribute("data-pressed", "false");
  });
});

describe("PanelHistory - header", () => {
  it("shows the close button by default (bottom sheet)", () => {
    const onClose = vi.fn();
    renderPanel(buildEntries(1), { onClose });

    fireEvent.click(screen.getByRole("button", { name: "Close history" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("hides the close button when hasCloseButton is false (desktop column)", () => {
    renderPanel(buildEntries(1), { hasCloseButton: false });
    expect(screen.queryByRole("button", { name: "Close history" })).toBeNull();
  });

  it("no longer renders the back-to-calculator button", () => {
    renderPanel(buildEntries(1));
    expect(screen.queryByRole("button", { name: "Back to calculator" })).toBeNull();
  });
});
