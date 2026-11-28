// @vitest-environment jsdom
import { StrictMode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { BottomSheet } from "@/app/_components/sheet";

beforeAll(() => {
  // jsdom does not implement the modal <dialog> API yet.
  HTMLDialogElement.prototype.showModal ??= function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close ??= function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
  };
  Element.prototype.setPointerCapture ??= () => {};
});

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  document.body.style.overflow = "";
});

describe("BottomSheet", () => {
  it("opens as a modal dialog labelled by its title and locks page scroll", () => {
    render(<BottomSheet title="History" onClose={() => {}}>content</BottomSheet>);

    const sheet = screen.getByRole("dialog", { name: "History" });
    expect(sheet).toHaveAttribute("open");
    expect(document.body.style.overflow).toBe("hidden");
  });

  it("passes requestClose to render-prop children and calls onClose after the exit animation", () => {
    const onClose = vi.fn();
    render(
      <BottomSheet title="History" onClose={onClose}>
        {(requestClose) => <button onClick={requestClose}>Done</button>}
      </BottomSheet>
    );

    fireEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onClose).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("closes on Escape (dialog cancel) and on a backdrop click", () => {
    const onClose = vi.fn();
    render(<BottomSheet title="History" onClose={onClose}>content</BottomSheet>);
    const sheet = screen.getByRole("dialog", { name: "History" });

    fireEvent(sheet, new Event("cancel", { cancelable: true }));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onClose).toHaveBeenCalledTimes(1);

    cleanup();
    const onBackdropClose = vi.fn();
    render(<BottomSheet title="History" onClose={onBackdropClose}>content</BottomSheet>);
    fireEvent.click(screen.getByRole("dialog", { name: "History" }));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onBackdropClose).toHaveBeenCalledTimes(1);
  });

  it("does not close when clicking inside the sheet content", () => {
    const onClose = vi.fn();
    render(<BottomSheet title="History" onClose={onClose}><p>Inside</p></BottomSheet>);

    fireEvent.click(screen.getByText("Inside"));
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onClose).not.toHaveBeenCalled();
  });

  it("restores page scroll when it unmounts", () => {
    const { unmount } = render(<BottomSheet title="History" onClose={() => {}}>content</BottomSheet>);
    unmount();
    expect(document.body.style.overflow).toBe("");
  });
});

describe("BottomSheet - drag to close", () => {
  function getHandle(sheet: HTMLElement) {
    return sheet.firstElementChild as HTMLElement;
  }

  it("slides out from the release point when dragged past the threshold", () => {
    const onClose = vi.fn();
    render(<BottomSheet title="History" onClose={onClose}>content</BottomSheet>);
    const sheet = screen.getByRole("dialog", { name: "History" });
    const handle = getHandle(sheet);

    fireEvent.pointerDown(handle, { clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientY: 260, pointerId: 1 });
    expect(sheet.style.transform).toBe("translateY(160px)");
    fireEvent.pointerUp(handle, { clientY: 260, pointerId: 1 });

    expect(sheet.style.transform).toBe("translateY(100%)");
    expect(sheet).not.toHaveAttribute("data-dragging");
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("snaps back without closing after a short drag", () => {
    const onClose = vi.fn();
    render(<BottomSheet title="History" onClose={onClose}>content</BottomSheet>);
    const sheet = screen.getByRole("dialog", { name: "History" });
    const handle = getHandle(sheet);

    fireEvent.pointerDown(handle, { clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(handle, { clientY: 150, pointerId: 1 });
    fireEvent.pointerUp(handle, { clientY: 150, pointerId: 1 });

    expect(sheet.style.transform).toBe("");
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(onClose).not.toHaveBeenCalled();
  });
});

describe("BottomSheet - StrictMode", () => {
  it("does not call showModal() again on a dialog that is already open", () => {
    const showModal = vi.spyOn(HTMLDialogElement.prototype, "showModal");
    render(
      <StrictMode>
        <BottomSheet title="History" onClose={() => {}}>content</BottomSheet>
      </StrictMode>
    );
    expect(showModal).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("dialog", { name: "History" })).toHaveAttribute("open");
    showModal.mockRestore();
  });
});
