"use client";
import { useEffect, useRef, type ReactNode } from "react";
export function ServicesStack({ children }: { children: ReactNode }) {
  const list = useRef<HTMLOListElement>(null);
  useEffect(() => {
    const slots = Array.from(list.current!.children) as HTMLElement[];
    const motion = matchMedia(
      "(prefers-reduced-motion:no-preference) and (min-height:720px)",
    );
    let frame = 0;
    function paint() {
      frame = 0;
      const boxes = slots.map((slot) => slot.getBoundingClientRect());
      slots.forEach((slot, i) => {
        const card = slot.firstElementChild as HTMLElement;
        const next = boxes[i + 1];
        const p =
          motion.matches && next
            ? Math.min(
                1,
                Math.max(
                  0,
                  (boxes[i].bottom - next.top) / (boxes[i].height - 18),
                ),
              )
            : 0;
        card.style.transform = p
          ? `perspective(1200px) rotateX(${-12 * p}deg) scale(${1 - 0.05 * p}) translateY(${-10 * p}px)`
          : "";
        card.style.opacity = p ? String(1 - 0.28 * p) : "";
      });
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const observer = new IntersectionObserver(([entry]) => {
      window.removeEventListener("scroll", queue);
      if (entry.isIntersecting) {
        window.addEventListener("scroll", queue, { passive: true });
        queue();
      }
    });
    observer.observe(list.current!);
    motion.addEventListener("change", queue);
    window.addEventListener("resize", queue);
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
      motion.removeEventListener("change", queue);
      cancelAnimationFrame(frame);
    };
  }, []);
  return (
    <ol className="folder-deck" ref={list}>
      {children}
    </ol>
  );
}
