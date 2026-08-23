"use client";

import { useEffect, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSnackbar } from "@/app/_components/snackbar";

export function SinglePageNotice() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showSnackbar } = useSnackbar();
  const hasShownRef = useRef(false);

  useEffect(() => {
    if (searchParams.get("notice") !== "single-page") return;
    if (hasShownRef.current) return;
    hasShownRef.current = true;
    showSnackbar("Calcsss lives on a single page — you're already here.");
    router.replace("/", { scroll: false });
  }, [searchParams, router, showSnackbar]);

  return null;
}
