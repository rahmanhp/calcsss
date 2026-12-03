// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useFullscreen } from "@/app/_hooks/useFullscreen";

function press(key: string, init: KeyboardEventInit = {}) {
  const event = new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init });
  act(() => {
    window.dispatchEvent(event);
  });
  return event;
}

describe("useFullscreen", () => {
  afterEach(() => {
    cleanup();
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("works without the Fullscreen API (iPhone Safari): in-page mode only", () => {
    window.scrollTo = vi.fn();
    const { result } = renderHook(() => useFullscreen());
    expect(result.current.isFullscreen).toBe(false);
    act(() => result.current.toggle());
    expect(result.current.isFullscreen).toBe(true);
    act(() => result.current.toggle());
    expect(result.current.isFullscreen).toBe(false);
  });

  it("asks the browser for real fullscreen when it can", () => {
    window.scrollTo = vi.fn();
    const request = vi.fn(() => Promise.resolve());
    document.documentElement.requestFullscreen = request;
    const { result } = renderHook(() => useFullscreen());
    act(() => result.current.toggle());
    expect(request).toHaveBeenCalledOnce();
    // @ts-expect-error cleanup of the stub
    delete document.documentElement.requestFullscreen;
  });

  it("F toggles, Esc exits before the calculator sees it, and both stay quiet in fields and dialogs", () => {
    window.scrollTo = vi.fn();
    const { result } = renderHook(() => useFullscreen());

    press("f");
    expect(result.current.isFullscreen).toBe(true);
    const escape = press("Escape");
    expect(result.current.isFullscreen).toBe(false);
    expect(escape.defaultPrevented).toBe(true);

    // Esc outside fullscreen is left for the calculator (Clear).
    expect(press("Escape").defaultPrevented).toBe(false);

    press("f", { ctrlKey: true });
    expect(result.current.isFullscreen).toBe(false);

    const input = document.createElement("input");
    document.body.append(input);
    act(() => {
      input.dispatchEvent(new KeyboardEvent("keydown", { key: "f", bubbles: true, cancelable: true }));
    });
    expect(result.current.isFullscreen).toBe(false);

    const dialog = document.createElement("dialog");
    dialog.setAttribute("open", "");
    document.body.append(dialog);
    press("f");
    expect(result.current.isFullscreen).toBe(false);
  });
});
