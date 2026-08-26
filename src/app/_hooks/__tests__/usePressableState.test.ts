// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { usePressableState } from "@/app/_hooks/usePressableState";

describe("usePressableState", () => {
  it("defaults to not pressed", () => {
    const { result } = renderHook(() => usePressableState());
    expect(result.current.pressed).toBe(false);
  });

  it("updates pressed state via setPressed", () => {
    const { result } = renderHook(() => usePressableState());

    act(() => result.current.setPressed(true));
    expect(result.current.pressed).toBe(true);

    act(() => result.current.setPressed(false));
    expect(result.current.pressed).toBe(false);
  });

  it("keeps state independent across separate hook instances", () => {
    const { result: a } = renderHook(() => usePressableState());
    const { result: b } = renderHook(() => usePressableState());

    act(() => a.current.setPressed(true));

    expect(a.current.pressed).toBe(true);
    expect(b.current.pressed).toBe(false);
  });
});
