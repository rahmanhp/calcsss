// @vitest-environment jsdom
import { useRef, useState } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { DatePicker, DatePickerPopover } from "@/app/_components/date-picker";

beforeAll(() => {
  // jsdom does not implement the <dialog> show()/close() API yet.
  HTMLDialogElement.prototype.show ??= function show(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 2, 12));
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const day = (name: string) => screen.getByRole("gridcell", { name });

describe("DatePicker", () => {
  it("shows six Monday-first weeks with the selected day and today marked", () => {
    render(<DatePicker value="2026-12-15" onSelect={() => {}} />);

    expect(screen.getByRole("grid", { name: "December 2026" })).toBeInTheDocument();
    expect(screen.getAllByRole("columnheader").map((header) => header.textContent)).toEqual([
      "Mo", "Tu", "We", "Th", "Fr", "Sa", "Su",
    ]);
    expect(screen.getAllByRole("gridcell")).toHaveLength(42);
    expect(day("Tuesday, 15 December 2026")).toHaveAttribute("aria-selected", "true");
    expect(day("Wednesday, 2 December 2026")).toHaveAttribute("aria-current", "date");
    expect(day("Monday, 30 November 2026")).toHaveAttribute("data-outside", "true");
    expect(screen.getByText("Wed, 2 Dec 2026")).toBeInTheDocument();
  });

  it("selects a clicked day, including one from the next month", () => {
    const onSelect = vi.fn();
    render(<DatePicker value="2026-12-15" onSelect={onSelect} />);

    fireEvent.click(day("Sunday, 3 January 2027"));
    expect(onSelect).toHaveBeenCalledWith("2027-01-03");
  });

  it("moves focus with the arrow, Home/End and Page keys and picks with Enter", () => {
    const onSelect = vi.fn();
    render(<DatePicker value="2026-12-15" onSelect={onSelect} autoFocus />);

    expect(day("Tuesday, 15 December 2026")).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(day("Wednesday, 16 December 2026")).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(day("Wednesday, 23 December 2026")).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "Home" });
    expect(day("Monday, 21 December 2026")).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "End" });
    expect(day("Sunday, 27 December 2026")).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "PageDown" });
    expect(screen.getByRole("grid", { name: "January 2027" })).toBeInTheDocument();
    expect(day("Wednesday, 27 January 2027")).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "PageUp", shiftKey: true });
    expect(day("Tuesday, 27 January 2026")).toHaveFocus();

    // Every day is a real <button>, so Enter clicks it.
    fireEvent.click(document.activeElement!);
    expect(onSelect).toHaveBeenCalledWith("2026-01-27");
  });

  it("pages months with the header buttons", () => {
    render(<DatePicker value="2026-12-15" onSelect={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("grid", { name: "January 2027" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByRole("grid", { name: "November 2026" })).toBeInTheDocument();
  });

  it("switches to a month list and back to the chosen month", () => {
    render(<DatePicker value="2026-12-15" onSelect={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: "December 2026, choose a month" }));
    expect(screen.getByRole("grid", { name: "2026" })).toBeInTheDocument();
    expect(screen.getByRole("gridcell", { name: "December 2026" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Pick a month")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Next year" }));
    fireEvent.click(screen.getByRole("gridcell", { name: "March 2027" }));
    expect(screen.getByRole("grid", { name: "March 2027" })).toBeInTheDocument();
    expect(day("Monday, 15 March 2027")).toHaveFocus();
  });

  it("moves focus into the month list and walks it with the keyboard", () => {
    render(<DatePicker value="2026-12-15" onSelect={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: "December 2026, choose a month" }));
    expect(screen.getByRole("gridcell", { name: "December 2026" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowRight" });
    expect(screen.getByRole("grid", { name: "2027" })).toBeInTheDocument();
    expect(screen.getByRole("gridcell", { name: "January 2027" })).toHaveFocus();
    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("gridcell", { name: "April 2027" })).toHaveFocus();

    fireEvent.click(document.activeElement!);
    expect(day("Thursday, 15 April 2027")).toHaveFocus();
  });

  it("opens a year list from the month list and walks it with the keyboard", () => {
    render(<DatePicker value="2026-12-15" onSelect={() => {}} />);

    fireEvent.click(screen.getByRole("button", { name: "December 2026, choose a month" }));
    fireEvent.click(screen.getByRole("button", { name: "2026, choose a year" }));
    expect(screen.getByRole("grid", { name: "2016–2027" })).toBeInTheDocument();
    expect(screen.getByRole("gridcell", { name: "2026" })).toHaveFocus();
    expect(screen.getByRole("gridcell", { name: "2026" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Pick a year")).toBeInTheDocument();

    fireEvent.keyDown(document.activeElement!, { key: "ArrowDown" });
    expect(screen.getByRole("grid", { name: "2028–2039" })).toBeInTheDocument();
    expect(screen.getByRole("gridcell", { name: "2029" })).toHaveFocus();

    fireEvent.click(screen.getByRole("button", { name: "Previous 12 years" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous 12 years" }));
    fireEvent.click(screen.getByRole("gridcell", { name: "2005" }));
    expect(screen.getByRole("grid", { name: "2005" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("gridcell", { name: "March 2005" }));
    expect(day("Tuesday, 15 March 2005")).toHaveFocus();
  });

  it("picks today from the footer", () => {
    const onSelect = vi.fn();
    render(<DatePicker value="2025-05-05" onSelect={onSelect} />);

    fireEvent.click(screen.getByRole("button", { name: "Today, Wednesday, 2 December 2026" }));
    expect(onSelect).toHaveBeenCalledWith("2026-12-02");
  });
});

function PopoverHarness({ onSelect = () => {} }: { onSelect?: (isoDate: string) => void }) {
  const fieldRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div ref={fieldRef}>
      <button ref={triggerRef} type="button">From</button>
      <span>Outside</span>
      {isOpen && (
        <DatePickerPopover
          label="From date"
          value="2026-12-15"
          anchorRef={fieldRef}
          returnFocusRef={triggerRef}
          onSelect={onSelect}
          onClose={() => setIsOpen(false)}
        />
      )}
    </div>
  );
}

describe("DatePickerPopover", () => {
  it("opens as a dialog, focuses the selected day and closes on Escape with focus back on the field", () => {
    render(<PopoverHarness />);

    const popover = screen.getByRole("dialog", { name: "From date" });
    expect(popover).toHaveAttribute("open");
    expect(day("Tuesday, 15 December 2026")).toHaveFocus();

    fireEvent.keyDown(day("Tuesday, 15 December 2026"), { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "From" })).toHaveFocus();
  });

  it("closes after a pick and on a press outside", () => {
    const onSelect = vi.fn();
    const { unmount } = render(<PopoverHarness onSelect={onSelect} />);

    fireEvent.click(day("Friday, 18 December 2026"));
    expect(onSelect).toHaveBeenCalledWith("2026-12-18");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    unmount();

    render(<PopoverHarness />);
    fireEvent.pointerDown(document.body);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
