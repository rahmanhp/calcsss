"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Snackbar } from "@/app/_components/snackbar";

const AUTO_DISMISS_MS = 5000;

export function SinglePageNotice() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (searchParams.get("notice") !== "single-page") return;
    setVisible(true);
    router.replace("/", { scroll: false });
  }, [searchParams, router]);

  useEffect(() => {
    if (!visible) return;
    const timer = setTimeout(() => setVisible(false), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
  }, [visible]);

  if (!visible) return null;

  return (
    <Snackbar message="Calcsss only has one page" onClose={() => setVisible(false)} />
  );
}
