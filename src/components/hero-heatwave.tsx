"use client";

import { useEffect, useRef, useState } from "react";
import Heatwave from "./reactbits/Heatwave";
import { COLORAMA_DEFAULT_STOPS } from "@/lib/colorama-ramp";
import { useReducedMotion } from "./use-reduced-motion";

export function HeroHeatwave() {
  const host = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    let inView = true;
    const sync = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(host.current!);
    document.addEventListener("visibilitychange", sync);
    sync();
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return (
    <div
      ref={host}
      className="hero-heatwave absolute inset-0 z-0 pointer-events-none"
      aria-hidden="true"
    >
      <Heatwave
        preset="infrared"
        colors={COLORAMA_DEFAULT_STOPS}
        backgroundColor="#0B0B0F"
        sharpness={1.15}
        shimmer={0.5}
        speed={0.8}
        mouseInteraction
        clickWave
        fade={0.35}
        dpr={
          typeof window === "undefined"
            ? 1
            : Math.min(window.devicePixelRatio, 2)
        }
        paused={reduced || !visible}
      />
    </div>
  );
}
