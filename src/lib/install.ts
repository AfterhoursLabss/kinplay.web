import { useSyncExternalStore } from "react";

/**
 * Installing Kinplay as an app (see docs/pwa.md). Chrome, Edge and other Chromium browsers hand over an install prompt, which the
 * script in the root layout catches before React starts. Safari and Firefox have none, so people get steps instead.
 */
interface InstallPrompt extends Event { prompt(): Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> }
declare global { interface Window { __installPrompt?: InstallPrompt | null } }

/** `ready` = the browser can install it now; `ios` and `other` need the person to do it from a menu. */
export type InstallState = "unknown" | "ready" | "installed" | "ios" | "other";

/** Running as an installed app rather than in a browser tab. */
export const isStandalone = () => window.matchMedia("(display-mode: standalone)").matches || (navigator as { standalone?: boolean }).standalone === true;

// iPads say they are Macs, but only they have a touch screen.
const isIos = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);

let installed = false;
const subscribe = (cb: () => void) => {
  const done = () => { installed = true; window.__installPrompt = null; cb(); };
  window.addEventListener("kinplay:install", cb);
  window.addEventListener("appinstalled", done);
  return () => { window.removeEventListener("kinplay:install", cb); window.removeEventListener("appinstalled", done); };
};
const read = (): InstallState => installed || isStandalone() ? "installed" : window.__installPrompt ? "ready" : isIos() ? "ios" : "other";

export const useInstallState = () => useSyncExternalStore(subscribe, read, () => "unknown" as const);

/** Opens the browser's install prompt. A prompt works once, so it is dropped afterwards. */
export async function promptInstall(): Promise<"accepted" | "dismissed" | "unavailable"> {
  const e = window.__installPrompt;
  if (!e) return "unavailable";
  try {
    await e.prompt();
    return (await e.userChoice).outcome;
  } catch {
    return "unavailable"; // the browser refused, so show the steps instead
  } finally {
    window.__installPrompt = null;
    window.dispatchEvent(new Event("kinplay:install"));
  }
}
