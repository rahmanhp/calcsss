"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { shouldIgnoreCalculatorShortcut } from "./useCalculatorButtonPress";

type FullscreenDocument = Document & {
  webkitFullscreenElement?: Element | null;
  webkitExitFullscreen?: () => Promise<void> | void;
};
type FullscreenElement = HTMLElement & { webkitRequestFullscreen?: () => Promise<void> | void };

function getFullscreenElement(): Element | null {
  const doc = document as FullscreenDocument;
  return doc.fullscreenElement ?? doc.webkitFullscreenElement ?? null;
}

async function requestBrowserFullscreen(): Promise<void> {
  const root = document.documentElement as FullscreenElement;
  if (root.requestFullscreen) await root.requestFullscreen();
  else await root.webkitRequestFullscreen?.();
}

async function exitBrowserFullscreen(): Promise<void> {
  const doc = document as FullscreenDocument;
  if (doc.exitFullscreen) await doc.exitFullscreen();
  else await doc.webkitExitFullscreen?.();
}

/**
 * Fullscreen mode: the page hides everything but the calculator and history, which fill the
 * screen height like a calculator app. It also asks the browser for real fullscreen where it
 * can; where it can't (iPhone Safari) or the request is refused, the in-page mode alone applies.
 * F toggles it, Esc leaves it.
 */
export function useFullscreen() {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const isFullscreenRef = useRef(false);

  useEffect(() => {
    isFullscreenRef.current = isFullscreen;
  }, [isFullscreen]);

  const enter = useCallback(() => {
    setIsFullscreen(true);
    window.scrollTo({ top: 0 });
    requestBrowserFullscreen().catch(() => {
      // Refused or unsupported: keep the in-page fullscreen.
    });
  }, []);

  const exit = useCallback(() => {
    setIsFullscreen(false);
    if (getFullscreenElement()) exitBrowserFullscreen().catch(() => {});
  }, []);

  const toggle = useCallback(() => {
    if (isFullscreenRef.current) exit();
    else enter();
  }, [enter, exit]);

  // The browser leaves real fullscreen on its own (Esc, its own UI): follow it.
  useEffect(() => {
    let wasBrowserFullscreen = false;
    const handleChange = () => {
      const isBrowserFullscreen = getFullscreenElement() !== null;
      if (wasBrowserFullscreen && !isBrowserFullscreen) setIsFullscreen(false);
      wasBrowserFullscreen = isBrowserFullscreen;
    };
    document.addEventListener("fullscreenchange", handleChange);
    document.addEventListener("webkitfullscreenchange", handleChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleChange);
      document.removeEventListener("webkitfullscreenchange", handleChange);
    };
  }, []);

  // Capture phase, so Esc leaves fullscreen before the calculator reads it as Clear.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.repeat) return;
      const isToggleKey = event.key.toLowerCase() === "f";
      const isExitKey = event.key === "Escape" && isFullscreenRef.current;
      if ((!isToggleKey && !isExitKey) || shouldIgnoreCalculatorShortcut(event)) return;
      event.preventDefault();
      if (isExitKey) exit();
      else toggle();
    };
    window.addEventListener("keydown", handleKeyDown, true);
    return () => window.removeEventListener("keydown", handleKeyDown, true);
  }, [exit, toggle]);

  return { isFullscreen, toggle, exit };
}
