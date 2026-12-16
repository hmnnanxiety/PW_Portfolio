"use client";

import dynamic from "next/dynamic";
import "@/styles/hero-reel.css";

// Remotion's Player is browser-only and heavy, so it loads after the page is interactive.
// The placeholder reserves the same 21:9 box, so nothing shifts when the reel arrives.
const HeroReelPlayer = dynamic(() => import("@/components/hero-reel-player"), {
  ssr: false,
  loading: () => <div className="hero-reel" aria-hidden="true" />,
});

export function HeroReelStage() {
  return <HeroReelPlayer />;
}
