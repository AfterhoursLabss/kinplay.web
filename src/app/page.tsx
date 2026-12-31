import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Hero from "@/components/landing/Hero";
import ValueStrip from "@/components/landing/ValueStrip";
import GameGrid from "@/components/landing/GameGrid";
import Together from "@/components/landing/Together";
import HowItWorks from "@/components/landing/HowItWorks";
import HomeFaq from "@/components/landing/HomeFaq";
import GetTheApp from "@/components/landing/GetTheApp";
import FinalCTA from "@/components/landing/FinalCTA";
import Footer from "@/components/layout/Footer";
import { MotionRoot } from "@/components/motion/Reveal";
import { ScrollProgress } from "@/components/motion/Scroll";
import Backdrop from "@/components/landing/Backdrop";
import Kite from "@/components/landing/nostalgia/Kite";
import BachpanCorner from "@/components/landing/nostalgia/BachpanCorner";
import JsonLd from "@/components/seo/JsonLd";
import { homeJsonLd } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };

/** Phones open straight on the games, like the app. The introduction sections are for tablets and up. */
const WIDE = "hidden sm:block";

export default function Home() {
  return (
    <MotionRoot>
      <JsonLd data={homeJsonLd()} />
      <div className={WIDE}><ScrollProgress /></div>
      <Navbar />
      {/* The bar floats this far below its place in the page, so on phones the games start lower too. */}
      <main id="top" className="max-sm:pt-3">
        <div className={WIDE}><Backdrop kind="paper"><Kite /><Hero /></Backdrop></div>
        <div className={WIDE}><Backdrop kind="graph"><ValueStrip /></Backdrop></div>
        <Backdrop kind="pinboard"><GameGrid /></Backdrop>
        <Backdrop kind="gingham"><BachpanCorner /></Backdrop>
        <div className={WIDE}><Backdrop kind="confetti"><Together /></Backdrop></div>
        <div className={WIDE}><Backdrop kind="ruled"><HowItWorks /></Backdrop></div>
        <Backdrop kind="graph"><GetTheApp /></Backdrop>
        <Backdrop kind="index"><HomeFaq /></Backdrop>
        <div className={WIDE}><FinalCTA /></div>
      </main>
      <Footer />
    </MotionRoot>
  );
}
