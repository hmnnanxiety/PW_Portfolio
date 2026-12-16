"use client";

import { useEffect, useRef, type ReactNode } from "react";

// One-shot entrance. Unenhanced HTML and the reduced-motion state are visible.
export function AnimatedContent({
  children,
  className = "",
  distance = -28,
  direction = "vertical",
  initialOpacity = 0,
  scale = 0.94,
  duration = 0.72,
  threshold = 0.12,
}: {
  children: ReactNode;
  className?: string;
  distance?: number;
  direction?: "vertical" | "horizontal";
  initialOpacity?: number;
  scale?: number;
  duration?: number;
  threshold?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    if (reduce.matches || !("IntersectionObserver" in window)) return;
    let animation: Animation | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        // A long mobile catalog can be taller than eight screens.
        const tall =
          entry.boundingClientRect.height * threshold > innerHeight * 0.9;
        if (
          !entry.isIntersecting ||
          (!tall && entry.intersectionRatio < threshold)
        )
          return;
        observer.disconnect();
        el.style.willChange = "transform, opacity";
        // Sample expo.out so the scale and drop share one compositor animation.
        animation = el.animate(
          Array.from({ length: 25 }, (_, i) => {
            const remaining = i === 24 ? 0 : 2 ** ((-10 * i) / 24);
            return {
              transform:
                "translate" +
                (direction === "vertical" ? "Y" : "X") +
                "(" +
                distance * remaining +
                "px) scale(" +
                (1 - (1 - scale) * remaining) +
                ")",
              opacity: 1 - (1 - initialOpacity) * remaining,
            };
          }),
          { duration: duration * 1000 },
        );
        el.style.removeProperty("opacity");
        animation.onfinish = settle;
      },
      { threshold: [0, threshold] },
    );
    function settle() {
      observer.disconnect();
      animation?.cancel();
      el.style.removeProperty("opacity");
      el.style.removeProperty("will-change");
    }
    el.style.opacity = String(initialOpacity);
    observer.observe(el);
    reduce.addEventListener("change", settle);
    el.addEventListener("focusin", settle);
    return () => {
      settle();
      reduce.removeEventListener("change", settle);
      el.removeEventListener("focusin", settle);
    };
  }, [distance, direction, initialOpacity, scale, duration, threshold]);
  return (
    <div ref={ref} className={"rb-entrance min-w-0 " + className}>
      {children}
    </div>
  );
}
