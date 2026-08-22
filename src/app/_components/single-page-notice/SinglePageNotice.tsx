"use client";

import { useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSnackbar } from "@/app/_components/snackbar";

export function SinglePageNotice() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { showSnackbar } = useSnackbar();

  useEffect(() => {
    if (searchParams.get("notice") !== "single-page") return;
    showSnackbar("Calcsss only has one page");
    router.replace("/", { scroll: false });
  }, [searchParams, router, showSnackbar]);

  return null;
}
