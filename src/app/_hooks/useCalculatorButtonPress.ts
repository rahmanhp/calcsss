import { useEffect, useRef, useState } from "react";

export function useCalculatorButtonPress(keyBinding?: string | string[]) {
  const [pressed, setPressed] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!keyBinding) return;
    const keys = (Array.isArray(keyBinding) ? keyBinding : [keyBinding]).map((key) => key.toLowerCase());

    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      // A modal (history sheet, changelog) owns the keyboard: Escape must close it,
      // and digits must not leak into the calculator behind it.
      if (document.querySelector("dialog[open]")) return;
      if (!keys.includes(event.key.toLowerCase())) return;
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
