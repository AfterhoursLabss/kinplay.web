"use client";
import { useState } from "react";
import { CircleCheck, Download } from "lucide-react";
import Logo from "@/components/layout/Logo";
import { Reveal } from "@/components/motion/Reveal";
import { RevealHeading, Scribble } from "@/components/motion/Scroll";
import { track } from "@/lib/analytics";
import { promptInstall, useInstallState } from "@/lib/install";
import { button } from "@/lib/ui";

const STEPS = {
  ios: ["Tap the Share button in your browser.", "Choose Add to Home Screen.", "Tap Add. Kinplay is now on your home screen."],
  other: ["Open your browser's menu.", "Choose Install app or Add to Home screen.", "No such option? Open this page in Chrome or Edge."],
};

/** Installs the website as an app: the browser's own prompt where there is one, otherwise the steps to do it by hand. */
export default function GetTheApp() {
  const state = useInstallState();
  const [help, setHelp] = useState(false);

  async function install() {
    const result = await promptInstall();
    track("install_click", { result });
    if (result === "unavailable") setHelp(true);
  }

  return (
    <section id="app" aria-labelledby="app-h" className="hide-in-app mx-auto max-w-3xl px-5 py-16 text-center sm:px-6">
      <RevealHeading id="app-h" className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Get the <Scribble key="s" color="var(--color-pink)">app</Scribble></RevealHeading>
      <Reveal delay={0.15} className="paper mx-auto mt-10 max-w-xl rounded-lg border border-line p-6 sm:p-8">
        <div className="flex justify-center"><Logo /></div>
        <p className="mt-4 text-lg text-muted">Put Kinplay on your phone or computer. It opens like any app, and most games work without internet.</p>
        {state === "installed" ? (
          <p role="status" className="mt-6 inline-flex items-center gap-2 font-display text-lg font-bold"><CircleCheck size={22} className="text-lav-text" aria-hidden="true" /> Installed. Open Kinplay from your apps.</p>
        ) : (
          <button type="button" onClick={install} aria-expanded={state === "ready" ? undefined : help} className={button("primary", "lg", "mt-6 w-full sm:w-auto")}>
            <Download size={20} aria-hidden="true" /> Install Kinplay
          </button>
        )}
        <div role="status">
          {help && (state === "ios" || state === "other") && (
            <ol className="mx-auto mt-6 max-w-sm list-decimal space-y-2 rounded-2xl bg-lav-soft py-4 pl-9 pr-4 text-left font-medium">
              {STEPS[state].map((s) => <li key={s}>{s}</li>)}
            </ol>
          )}
        </div>
        <p className="mt-4 text-sm text-muted">Free, small and no app store needed.</p>
      </Reveal>
    </section>
  );
}
