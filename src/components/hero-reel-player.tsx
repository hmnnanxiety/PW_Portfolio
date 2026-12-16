"use client";

import { Player, type PlayerRef } from "@remotion/player";
import { useEffect, useRef } from "react";
import { useReducedMotion } from "@/components/use-reduced-motion";
import { HeroReel } from "@/remotion/HeroReel";
import { REEL } from "@/remotion/reel-config";

export default function HeroReelPlayer() {
  const frame = useRef<HTMLDivElement>(null);
  const player = useRef<PlayerRef>(null);
  const reduced = useReducedMotion();

  // Play only while visible and the tab is active. Reduced motion shows a still lockup frame.
  useEffect(() => {
    const host = frame.current;
    const instance = player.current;
    if (!host || !instance) return;

    if (reduced) {
      instance.pause();
      instance.seekTo(REEL.stillFrame);
      return;
    }

    let visible = false;
    const sync = () => {
      if (visible && !document.hidden) instance.play();
      else instance.pause();
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0.15 },
    );
    observer.observe(host);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      instance.pause();
    };
  }, [reduced]);

  // Subtle mouse-hover parallax: normalized --reel-x / --reel-y (-1..1) read by <Parallax> layers.
  useEffect(() => {
    const host = frame.current;
    if (!host || reduced) return;
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches)
      return;

    const onMove = (event: PointerEvent) => {
      const box = host.getBoundingClientRect();
      const norm = (value: number) => Math.max(-1, Math.min(1, value));
      if (event.pointerType !== "mouse") return;
      host.style.setProperty(
        "--reel-x",
        String(norm(((event.clientX - box.left) / box.width - 0.5) * 2)),
      );
      host.style.setProperty(
        "--reel-y",
        String(norm(((event.clientY - box.top) / box.height - 0.5) * 2)),
      );
    };
    const onLeave = () => {
      host.style.removeProperty("--reel-x");
      host.style.removeProperty("--reel-y");
    };

    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    return () => {
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      host.style.removeProperty("--reel-x");
      host.style.removeProperty("--reel-y");
    };
  }, [reduced]);

  return (
    <div
      ref={frame}
      className="hero-reel"
      role="img"
      aria-label="Motion reel: visuals, motion and systems, ending on the dimeees logo."
    >
      <Player
        ref={player}
        component={HeroReel}
        durationInFrames={REEL.durationInFrames}
        fps={REEL.fps}
        compositionWidth={REEL.width}
        compositionHeight={REEL.height}
        initialFrame={reduced ? REEL.stillFrame : 0}
        loop
        autoPlay={!reduced}
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen={false}
        spaceKeyToPlayOrPause={false}
        allowFullscreen={false}
        acknowledgeRemotionLicense
        style={{ width: "100%", display: "block" }}
      />
    </div>
  );
}
