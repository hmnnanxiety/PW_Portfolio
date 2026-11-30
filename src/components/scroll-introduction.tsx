"use client";

import { useEffect, useRef } from "react";

const introduction =
  "At UGM, I study how software works. On an edit timeline, I study how a moment feels. My projects take me from web apps and public data to the films that open a live event.";

export function ScrollIntroduction() {
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const root = section.current;
    if (!root) return;
    const letters = Array.from(
      root.querySelectorAll<HTMLElement>(".intro-letter"),
    );
    const motion = matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-height: 480px)",
    );
    let frame = 0;
    let shown = letters.length;
    function update() {
      frame = 0;
      const box = root!.getBoundingClientRect();
      const distance = Math.max(1, box.height - innerHeight);
      const lead = innerHeight * 0.36;
      const next = motion.matches
        ? Math.round(
            letters.length *
              Math.max(0, Math.min(1, (lead - box.top) / (distance + lead))),
          )
        : letters.length;
      for (let i = Math.min(next, shown); i < Math.max(next, shown); i++) {
        letters[i].toggleAttribute("data-waiting", i >= next);
      }
      shown = next;
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);
  return (
    <section className="scroll-intro" aria-label="Introduction" ref={section}>
      <div className="scroll-intro-stage shell">
        <p>
          <span className="sr-only">{introduction}</span>
          <span aria-hidden="true">
            {introduction.split(" ").map((word, index) => (
              <span key={index}>
                <span className="intro-word">
                  {Array.from(word, (letter, i) => (
                    <span className="intro-letter" key={i}>
                      {letter}
                    </span>
                  ))}
                </span>{" "}
              </span>
            ))}
          </span>
        </p>
      </div>
    </section>
  );
}
