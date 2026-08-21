"use client";

import type { ReactNode } from "react";
import { Link } from "./Link";

interface LinkDialogProps {
  onOpen: () => void;
  children: ReactNode;
}

export function LinkDialog({ onOpen, children }: LinkDialogProps) {
  return (
    <Link
      href="#"
      onClick={(event) => {
        event.preventDefault();
        onOpen();
      }}
    >
      {children}
    </Link>
  );
}
