"use client";

import { useState, type PointerEventHandler } from "react";

export function usePressableState() {
  const [pressed, setPressed] = useState(false);
  return { pressed, setPressed };
}

interface PressableExternalHandlers<T> {
  onPointerDown?: PointerEventHandler<T>;
  onPointerUp?: PointerEventHandler<T>;
  onPointerLeave?: PointerEventHandler<T>;
  onPointerCancel?: PointerEventHandler<T>;
}

export function usePressableProps<T = Element>(external: PressableExternalHandlers<T> = {}) {
  const { pressed, setPressed } = usePressableState();

  return {
    pressed,
    pressableProps: {
      "data-pressed": pressed,
      onPointerDown: (event: Parameters<NonNullable<typeof external.onPointerDown>>[0]) => {
        setPressed(true);
        external.onPointerDown?.(event);
      },
      onPointerUp: (event: Parameters<NonNullable<typeof external.onPointerUp>>[0]) => {
        setPressed(false);
        external.onPointerUp?.(event);
      },
      onPointerLeave: (event: Parameters<NonNullable<typeof external.onPointerLeave>>[0]) => {
        setPressed(false);
        external.onPointerLeave?.(event);
      },
      onPointerCancel: (event: Parameters<NonNullable<typeof external.onPointerCancel>>[0]) => {
        setPressed(false);
        external.onPointerCancel?.(event);
      },
    },
  };
}
