"use client";

import { useSyncExternalStore } from "react";

const MOBILE_UA_PATTERN = /Android|iPhone|iPod|iPad|Mobile|Tablet/i;
const TABLET_MAX_WIDTH_QUERY = "(max-width: 1024px)";

function detectMobileOrTablet(): boolean {
  if (typeof window === "undefined" || typeof navigator === "undefined") return false;

  const matchesUaKeyword = MOBILE_UA_PATTERN.test(navigator.userAgent);
  if (matchesUaKeyword) return true;

  const hasTouchSupport = navigator.maxTouchPoints > 0 || "ontouchstart" in window;
  const matchesTabletWidth = window.matchMedia(TABLET_MAX_WIDTH_QUERY).matches;
  return hasTouchSupport && matchesTabletWidth;
}

function subscribe(onChange: () => void): () => void {
  const mediaQuery = window.matchMedia(TABLET_MAX_WIDTH_QUERY);
  mediaQuery.addEventListener("change", onChange);
  return () => mediaQuery.removeEventListener("change", onChange);
}

// The device class is external, browser-owned state, so it is read through
// useSyncExternalStore instead of being copied into React state in an effect.
export function useIsMobileOrTabletDevice(): boolean {
  return useSyncExternalStore(subscribe, detectMobileOrTablet, () => false);
}
