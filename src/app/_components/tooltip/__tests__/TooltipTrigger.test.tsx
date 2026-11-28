// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TooltipTrigger } from "@/app/_components/tooltip";

function mockRect(rect: Partial<DOMRect>) {
  return vi.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue({
    x: 0, y: 0, top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, toJSON: () => ({}),
    ...rect,
  } as DOMRect);
}

// jsdom never treats focus as :focus-visible; simulate keyboard focus.
function mockKeyboardFocus() {
  const original = Element.prototype.matches;
  vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector: string) {
    return selector === ":focus-visible" ? true : original.call(this, selector);
  });
}

function renderTrigger(label = "Open history") {
  mockKeyboardFocus();
  render(
    <TooltipTrigger label={label}>
      <button type="button">trigger</button>
    </TooltipTrigger>
  );
  return screen.getByRole("button", { name: "trigger" });
}

function getAnchor() {
  return document.querySelector('[class*="tooltipAnchor"]') as HTMLElement | null;
}

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("TooltipTrigger - viewport clamping", () => {
  it("shifts a tooltip that overflows the right edge back inside the viewport", () => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(375);
    // Trigger centered at x=360 (near the right edge); tooltip is 120px wide.
    mockRect({ left: 344, right: 376, width: 120 });
    fireEvent.focus(renderTrigger());

    const anchor = getAnchor();
    expect(anchor).not.toBeNull();
    // The center may go at most to 375 - 8 - 60 = 307px.
    expect(anchor!.style.left).toBe("307px");
  });

  it("does not loop when the tooltip is wider than the viewport", () => {
    vi.spyOn(window, "innerWidth", "get").mockReturnValue(200);
    const rect = mockRect({ left: -50, right: 300, width: 350 });
    fireEvent.focus(renderTrigger("A very long tooltip label that cannot fit on a small screen"));

    expect(getAnchor()).not.toBeNull();
    expect(rect.mock.calls.length).toBeLessThan(10);
  });
});

describe("TooltipTrigger - focus", () => {
  it("stays hidden when focus is not keyboard focus (e.g. restored after a tap)", () => {
    render(
      <TooltipTrigger label="Open history">
        <button type="button">trigger</button>
      </TooltipTrigger>
    );
    fireEvent.focus(screen.getByRole("button", { name: "trigger" }));
    expect(getAnchor()).toBeNull();
  });
});
