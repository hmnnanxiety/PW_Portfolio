"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { documentTop, observeLayout } from "./observe-layout";
import { useReducedMotion } from "./use-reduced-motion";

export function RecedingStage({ children }: { children: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const root = stage.current;
    const content = root?.querySelector<HTMLElement>(".base-content");
    if (reduced || !root || !content) return;

    let start = 0;
    let distance = 0;
    let frame = 0;
    let previous = 0;

    const paint = () => {
      frame = 0;
      // Recede only while the plum sheet covers the final viewport of the intro.
      const offset =
        Math.min(distance, Math.max(0, window.scrollY - start)) * 0.14;
      if (offset === previous) return;
      previous = offset;
      content.style.transform = offset ? `translate3d(0, ${offset}px, 0)` : "";
    };
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const release = observeLayout([root], () => {
      distance = window.innerHeight;
      start = documentTop(root) + root.offsetHeight - distance;
      schedule();
    });
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      release();
      window.removeEventListener("scroll", schedule);
      cancelAnimationFrame(frame);
      content.style.removeProperty("transform");
    };
  }, [reduced]);

  return (
    <div ref={stage} className="home-base">
      <div className="base-content">{children}</div>
    </div>
  );
}
