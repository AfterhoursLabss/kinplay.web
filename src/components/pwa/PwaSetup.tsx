"use client";
import { useEffect } from "react";
import { track } from "@/lib/analytics";
import { isStandalone } from "@/lib/install";

/**
 * Mounted once in the root layout. Registers the service worker (production only) and, for people who installed
 * the app, saves every game on the device so they work without internet.
 */
export default function PwaSetup() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const save = () => void navigator.serviceWorker.ready.then((r) => r.active?.postMessage("save-games"));
    const onInstalled = () => { track("app_installed"); save(); };
    window.addEventListener("appinstalled", onInstalled);
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).then(() => { if (isStandalone()) save(); }).catch(() => {});
    return () => window.removeEventListener("appinstalled", onInstalled);
  }, []);
  return null;
}
