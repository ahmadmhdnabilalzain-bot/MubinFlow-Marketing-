"use client";
import { useEffect } from "react";
import { withBase } from "../lib/base-path";

/** Registers the offline-shell worker; production only. */
export function PwaRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production"
      || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register(withBase("/sw.js"),
      { scope: withBase("/") }).catch(() => undefined);
  }, []);
  return null;
}
