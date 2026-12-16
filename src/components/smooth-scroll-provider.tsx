"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { documentTop, observeLayout } from "./observe-layout";
import "lenis/dist/lenis.css";
import { registerLenis } from "@/components/scroll-controller";

export function SmoothScrollProvider() {
  const path = usePathname();
  useEffect(() => {
    if (path !== "/") return;
    const intro = document.querySelector<HTMLElement>(
      ".editorial-intro.story-runway",
    );
    if (!intro) return;
    let start = 0,
      end = 0;
    const release = observeLayout([intro], () => {
      start = documentTop(intro);
      end = start + intro.offsetHeight;
    });
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let lenis: Lenis | undefined;
    let frame = 0;

    function tick(time: number) {
      lenis?.raf(time);
      frame = requestAnimationFrame(tick);
    }

    function sync() {
      cancelAnimationFrame(frame);
      lenis?.destroy();
      lenis = undefined;
      registerLenis(undefined);
      if (preference.matches) return;

      lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 0.95,
        virtualScroll: ({ deltaY }) => {
          const center = window.scrollY + window.innerHeight / 2;
          const inside =
            center >= start &&
            center < end &&
            center + deltaY >= start &&
            center + deltaY < end;
          if (!inside && lenis?.isScrolling === "smooth")
            lenis.scrollTo(window.scrollY, { immediate: true });
          return inside;
        },
      });

      registerLenis(lenis);
      frame = requestAnimationFrame(tick);
    }

    sync();
    preference.addEventListener("change", sync);
    return () => {
      release();
      preference.removeEventListener("change", sync);
      cancelAnimationFrame(frame);
      lenis?.destroy();
      registerLenis(undefined);
    };
  }, [path]);

  return null;
}
