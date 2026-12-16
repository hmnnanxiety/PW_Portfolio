"use client";

import localFont from "next/font/local";
import { useEffect, useRef } from "react";
import "@/styles/morphing-title.css";

const eudoxus = localFont({
  src: "../fonts/EudoxusSansGX.woff2",
  weight: "300 800",
  display: "swap",
});

export function MorphingHeroTitle() {
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (root.hasAttribute("data-home-introduced")) return;
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const animations: Animation[] = [];
    const stop = () => animations.forEach((animation) => animation.cancel());
    function enter() {
      if (preference.matches) return;
      const elapsed = performance.now() - Number(root.dataset.heroEnterAt);
      heading.current
        ?.querySelectorAll<HTMLElement>(".morph-glyph")
        .forEach((glyph, i) => {
          const column = i < 8 ? i : i - 8;
          const tall = (i % 3 === 1) !== (i % 2 === 0);
          const delay = Math.abs(column - 3.5) * 43 + (i < 8 ? 0 : 70);
          animations.push(
            glyph.animate(
              [
                {
                  transform: tall ? "scale(.74, 1.18)" : "scale(1.09, .78)",
                  fontVariationSettings: tall ? "'wght' 300" : "'wght' 800",
                },
                {
                  transform: "scale(1, 1)",
                  fontVariationSettings: "'wght' 700",
                },
              ],
              {
                delay: delay - elapsed,
                duration: 790,
                easing: "cubic-bezier(.32, 0, .16, 1)",
                fill: "backwards",
              },
            ),
          );
        });
    }
    if (root.dataset.heroEnterAt) enter();
    else window.addEventListener("portfolio:hero-enter", enter, { once: true });
    preference.addEventListener("change", stop);
    return () => {
      window.removeEventListener("portfolio:hero-enter", enter);
      preference.removeEventListener("change", stop);
      stop();
    };
  }, []);

  return (
    <h1
      id="intro-title"
      className="morph-title"
      ref={heading}
      aria-label="creative portfolio"
      style={{ fontFamily: eudoxus.style.fontFamily }}
    >
      {["creative", "portfolio"].map((word) => (
        <span key={word} className="morph-line" aria-hidden="true">
          {Array.from(word, (letter, index) => (
            <span className="morph-slot" key={index}>
              <span className="morph-metric">{letter}</span>
              <span className="morph-glyph">{letter}</span>
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
