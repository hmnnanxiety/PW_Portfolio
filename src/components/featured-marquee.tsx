"use client";

import { useEffect, useRef } from "react";

const title = "Featured Works";
const alphabet = "abcdefghijklmnopqrstuvwxyz";

export function FeaturedMarquee() {
  const track = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const line = track.current;
    if (!line) return;
    const words = Array.from(line.children) as HTMLElement[];
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let frame = 0;

    function update() {
      frame = 0;
      if (!line || !motion.matches) return;
      const box = line.parentElement!.getBoundingClientRect();
      if (box.bottom < 0 || box.top > innerHeight) return;
      const step = words[1].offsetLeft - words[0].offsetLeft;
      if (!step) return;
      const distance = (innerHeight - box.top) * 1.22;
      const offset = distance % step;
      line.style.transform = `translate3d(${-offset}px,0,0)`;
      words.forEach((word, index) => {
        const center = index * step - offset + word.offsetWidth / 2;
        const position = (center - box.width / 2) / box.width;
        word.style.transform = `skewX(${Math.max(-5, Math.min(5, position * 6))}deg)`;
        const label = word.firstElementChild as HTMLElement;
        const letters = title.split("");
        if (Math.abs(position) > 0.54) {
          const tick = Math.floor(distance / 65) + index;
          const slot = 1 + tick % 6;
          letters[slot] = alphabet[(tick * 7) % alphabet.length];
        }
        const value = letters.join("");
        if (label.textContent !== value) label.textContent = value;
      });
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    const observer = new ResizeObserver(schedule);
    observer.observe(line);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    motion.addEventListener("change", schedule);
    update();
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  return (
    <div className="featured-marquee">
      <h2 id="selected-title">
        <span className="sr-only">Featured works</span>
        <span className="featured-marquee-track" ref={track} aria-hidden="true">
          {[0, 1, 2, 3].map((copy) => (
            <span className="featured-repeat" key={copy}>
              <span>{title}</span><b>!</b>
            </span>
          ))}
        </span>
      </h2>
    </div>
  );
}
