"use client";

import { useEffect, useState } from "react";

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

export function useIsMobileOrTabletDevice(): boolean {
  const [isMobileOrTablet, setIsMobileOrTablet] = useState(detectMobileOrTablet);

  useEffect(() => {
    setIsMobileOrTablet(detectMobileOrTablet());

    const mediaQuery = window.matchMedia(TABLET_MAX_WIDTH_QUERY);
    const handleChange = () => setIsMobileOrTablet(detectMobileOrTablet());
    mediaQuery.addEventListener("change", handleChange);
    return () => mediaQuery.removeEventListener("change", handleChange);
  }, []);

  return isMobileOrTablet;
}
