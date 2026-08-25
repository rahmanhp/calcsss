// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { useIsNarrowViewport } from "@/app/_hooks/useIsNarrowViewport";

type Listener = () => void;

function mockMatchMedia(initialMatches: boolean) {
  let matches = initialMatches;
  const listeners = new Set<Listener>();

  window.matchMedia = ((query: string) => ({
    get matches() {
      return matches;
    },
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: (_event: string, listener: Listener) => listeners.add(listener),
    removeEventListener: (_event: string, listener: Listener) => listeners.delete(listener),
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia;

  return {
    setMatches: (next: boolean) => {
      matches = next;
      listeners.forEach((listener) => listener());
    },
    listenerCount: () => listeners.size,
  };
}

describe("useIsNarrowViewport", () => {
  let originalMatchMedia: typeof window.matchMedia;

  beforeEach(() => {
    originalMatchMedia = window.matchMedia;
  });

  afterEach(() => {
    window.matchMedia = originalMatchMedia;
  });

  it("returns true when the viewport already matches the narrow breakpoint", () => {
    mockMatchMedia(true);
    const { result } = renderHook(() => useIsNarrowViewport());
    expect(result.current).toBe(true);
  });

  it("returns false when the viewport does not match the narrow breakpoint", () => {
    mockMatchMedia(false);
    const { result } = renderHook(() => useIsNarrowViewport());
    expect(result.current).toBe(false);
  });

  it("updates when the media query change event fires", () => {
    const { setMatches } = mockMatchMedia(false);
    const { result } = renderHook(() => useIsNarrowViewport());
    expect(result.current).toBe(false);

    act(() => setMatches(true));
    expect(result.current).toBe(true);

    act(() => setMatches(false));
    expect(result.current).toBe(false);
  });

  it("cleans up the change listener on unmount", () => {
    const { listenerCount } = mockMatchMedia(false);
    const { unmount } = renderHook(() => useIsNarrowViewport());
    expect(listenerCount()).toBe(1);
    unmount();
    expect(listenerCount()).toBe(0);
  });
});
