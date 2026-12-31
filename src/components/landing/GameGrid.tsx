"use client";
import { useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import { categories, games as allGames, playModes, type Game } from "@/data/games";
import CategoryFilter, { type Filter } from "@/components/landing/CategoryFilter";
import CategoryMenu from "@/components/landing/CategoryMenu";
import JoinRoom from "@/components/landing/JoinRoom";
import ModeFilter, { type ModeChoice } from "@/components/landing/ModeFilter";
import GameCard from "@/components/landing/GameCard";
import { track } from "@/lib/analytics";
import { RevealHeading, Scribble } from "@/components/motion/Scroll";
import { button } from "@/lib/ui";

/**
 * The games with their filters. Phones get the same compact layout as the Kinplay app (keep the two alike).
 * Pass `games` from an API later; defaults to the hardcoded list.
 */
export default function GameGrid({ games = allGames }: { games?: Game[] }) {
  const [category, setCategory] = useState<Filter>("All");
  const [mode, setMode] = useState<ModeChoice>("all");
  const live = games.filter((g) => g.status === "live");
  const matchesMode = (g: Game, m: ModeChoice) => m === "all" || g.modes.includes(m);
  const matchesCategory = (g: Game) => category === "All" || g.category === category;
  // "Coming soon" teasers only show when no play-mode filter is set.
  const shown = games.filter((g) => matchesCategory(g) && (mode === "all" || (g.status === "live" && matchesMode(g, mode))));
  const counts = useMemo(() => {
    const c = { all: live.length } as Record<ModeChoice, number>;
    for (const m of playModes) c[m.id] = live.filter((g) => g.modes.includes(m.id)).length;
    return c;
  }, [live]);

  function pickCategory(c: Filter) {
    setCategory(c);
    track("filter_games", { mode, category: c });
  }

  return (
    <section id="games" aria-labelledby="games-h" className="mx-auto max-w-6xl px-4 pb-12 pt-4 sm:px-6 sm:py-20">
      {/* Phones: heading and category menu share one row, so games start near the top. */}
      <div className="flex items-center justify-between gap-3 sm:block sm:text-center">
        <RevealHeading id="games-h" className="whitespace-nowrap font-display text-2xl font-extrabold tracking-tight max-[380px]:text-xl sm:text-5xl">Pick your <Scribble key="s">game</Scribble></RevealHeading>
        <p className="mt-3 hidden text-lg text-muted sm:block">Play together on one phone, or online from anywhere.</p>
        <div className="w-40 min-w-0 sm:hidden"><CategoryMenu categories={categories} active={category} onChange={pickCategory} /></div>
      </div>
      <div className="mt-3 grid gap-3 sm:mt-8">
        <p className="hidden text-center text-sm font-bold uppercase tracking-wider text-muted sm:block">How do you want to play?</p>
        <ModeFilter active={mode} counts={counts} onChange={(m) => { setMode(m); track("filter_games", { mode: m, category }); }} />
        <div className="hidden sm:block"><CategoryFilter categories={categories} active={category} onChange={pickCategory} /></div>
      </div>
      {mode === "online" && <div className="mt-4 sm:hidden"><JoinRoom /></div>}
      <p className="sr-only" aria-live="polite">{shown.filter((g) => g.status === "live").length} games to play</p>
      {shown.length ? (
        <ul key={`${mode}-${category}`} className="mt-4 grid grid-cols-2 gap-3 sm:mt-10 sm:gap-x-5 sm:gap-y-8 lg:grid-cols-3 xl:grid-cols-4">
          {shown.map((g, i) => <GameCard key={g.id} game={g} index={i} />)}
        </ul>
      ) : (
        <div className="mx-auto mt-10 grid max-w-sm justify-items-center gap-3 text-center">
          <SearchX size={40} className="text-muted" aria-hidden="true" />
          <p className="font-bold">No games match both filters yet.</p>
          <button type="button" className={button("ghost", "md")} onClick={() => { setMode("all"); setCategory("All"); }}>Show every game</button>
        </div>
      )}
    </section>
  );
}
