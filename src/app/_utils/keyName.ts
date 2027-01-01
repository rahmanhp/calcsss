import type { ReactNode } from "react";

/**
 * People who speak to their device say what they see ("press MC"), so a key with a text label keeps that text at the
 * start of its accessible name: "MC, Memory clear" (WCAG 2.5.3). Symbols (√, x², ⌫) keep their plain name.
 */
export function getKeyName(children: ReactNode, label: string | undefined): string | undefined {
  if (!label || typeof children !== "string" || !/^[\w+−/!]{2,}$/.test(children)) return label;
  return label.toLowerCase().includes(children.toLowerCase()) ? label : `${children}, ${label}`;
}
