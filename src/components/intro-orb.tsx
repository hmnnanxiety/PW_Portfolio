"use client";

import { useEffect, useRef } from "react";

// The small eye shares the rose's section. Keep it on the compositor so it
// never needs a third WebGL context or its own render loop.
export function IntroOrb({ active }: { active: boolean }) {
  const pupil = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const eye = pupil.current;
    if (!active || !eye) return;
    const move = (event: PointerEvent) => {
      const x = (event.clientX / innerWidth - 0.5) * 15;
      const y = (event.clientY / innerHeight - 0.5) * 12;
      eye.style.transform = "translate3d(" + x + "px," + y + "px,0)";
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      window.removeEventListener("pointermove", move);
      eye.style.removeProperty("transform");
    };
  }, [active]);

  return (
    <span className="intro-orb" aria-hidden="true">
      <span ref={pupil} />
    </span>
  );
}
