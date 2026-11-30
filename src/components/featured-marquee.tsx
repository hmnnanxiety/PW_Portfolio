"use client";

import { useEffect, useRef } from "react";

const title = "FEATURED WORKS";
const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function FeaturedMarquee() {
  const scene = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const root = scene.current;
    const line = track.current;
    if (!root || !line) return;
    const letters = Array.from(line.children) as HTMLElement[];
    const motion = matchMedia(
      "(prefers-reduced-motion: no-preference) and (min-height: 480px)",
    );
    let frame = 0;
    let width = 0;
    let lastProgress = -1;

    function update() {
      frame = 0;
      const box = root!.getBoundingClientRect();
      const progress = motion.matches
        ? Math.min(
            1,
            Math.max(
              0,
              (innerHeight * 0.5 - box.top) /
                Math.max(1, box.height - innerHeight * 0.5),
            ),
          )
        : 0.5;
      if (progress === lastProgress && box.width === width) return;
      width = box.width;
      lastProgress = progress;
      const travel = (0.5 - progress) * 0.96;
      line!.style.translate = `${travel * width}px`;
      letters.forEach((letter, index) => {
        const character = title[index];
        const position = travel + (index / (title.length - 1) - 0.5) * 0.7;
        const bend = Math.min(1, Math.abs(travel) * 3);
        letter.style.transform = `translateY(${position ** 2 * bend * 2.7}em) rotate(${position * bend * 27}deg)`;
        const readable = Math.abs(travel) < 0.15 || Math.abs(position) < 0.22;
        const tick = Math.floor(progress * 90);
        const value =
          readable || character === " "
            ? character
            : glyphs[
                (index * 13 + tick * 17 + ((index * tick) % 19)) % glyphs.length
              ];
        if (letter.textContent !== value) letter.textContent = value;
      });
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
    <div className="featured-marquee" ref={scene}>
      <h2 id="selected-title">
        <span className="sr-only">Featured works</span>
        <span className="featured-marquee-track" ref={track} aria-hidden="true">
          {Array.from(title, (character, index) => (
            <span key={index}>{character}</span>
          ))}
        </span>
      </h2>
    </div>
  );
}
