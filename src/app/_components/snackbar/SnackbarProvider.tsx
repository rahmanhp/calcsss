"use client";

import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";
import { Snackbar } from "./Snackbar";
import styles from "./SnackbarProvider.module.css";

const AUTO_DISMISS_MS = 5000;

interface SnackbarItem {
  id: number;
  message: string;
}

interface SnackbarContextValue {
  showSnackbar: (message: string) => void;
}

const SnackbarContext = createContext<SnackbarContextValue | null>(null);

export function useSnackbar() {
  const context = useContext(SnackbarContext);
  if (!context) throw new Error("useSnackbar must be used within SnackbarProvider");
  return context;
}

export function SnackbarProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<SnackbarItem[]>([]);
  const idRef = useRef(0);

  const dismissSnackbar = useCallback((id: number) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showSnackbar = useCallback(
    (message: string) => {
      const id = idRef.current++;
      setItems((prev) => [...prev, { id, message }]);
      setTimeout(() => dismissSnackbar(id), AUTO_DISMISS_MS);
    },
    [dismissSnackbar]
  );

  return (
    <SnackbarContext.Provider value={{ showSnackbar }}>
      {children}
      <div className={styles.snackbarStack}>
        {items.map((item) => (
          <Snackbar key={item.id} message={item.message} onClose={() => dismissSnackbar(item.id)} />
        ))}
      </div>
    </SnackbarContext.Provider>
  );
}
