import { useEffect, useRef, useState } from "react";

/**
 * Calculator shortcuts stay quiet while the user types in a field (history search, date
 * picker) or while a modal is open: Escape must close it, and digits must not leak into
 * the calculator behind it.
 */
export function shouldIgnoreCalculatorShortcut(event: KeyboardEvent): boolean {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return true;
  const target = event.target as HTMLElement | null;
  if (target && (["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) || target.isContentEditable)) return true;
  return document.querySelector("dialog[open]") !== null;
}

export function useCalculatorButtonPress(keyBinding?: string | string[]) {
  const [pressed, setPressed] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!keyBinding) return;
    const keys = (Array.isArray(keyBinding) ? keyBinding : [keyBinding]).map((key) => key.toLowerCase());

    const handleKeyDown = (event: KeyboardEvent) => {
      if (!keys.includes(event.key.toLowerCase())) return;
      if (shouldIgnoreCalculatorShortcut(event)) return;
      if (buttonRef.current?.disabled) return;
      event.preventDefault();
      setPressed(true);
      buttonRef.current?.focus({ preventScroll: true });
      buttonRef.current?.click();
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      if (!keys.includes(event.key.toLowerCase())) return;
      setPressed(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [keyBinding]);

  return { pressed, setPressed, buttonRef };
}

/** Keyboard keys that have no visible key of their own (e.g. Delete → CE, "(" and ")"). */
export function useKeyboardShortcuts(shortcuts: Record<string, () => void>) {
  const shortcutsRef = useRef(shortcuts);

  useEffect(() => {
    shortcutsRef.current = shortcuts;
  });

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const action = shortcutsRef.current[event.key];
      if (!action || shouldIgnoreCalculatorShortcut(event)) return;
      event.preventDefault();
      action();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);
}
