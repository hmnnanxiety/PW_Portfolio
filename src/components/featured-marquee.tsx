"use client";

import { useEffect, useRef } from "react";

const title = "selected works!";
const cipher = "!<>-_[]{}—=+*^?#01";

export function FeaturedMarquee() {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    const node = heading.current;
    if (!node) return;
    const letters = Array.from(node.querySelectorAll("[data-glyph]"));
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;
    let locked = false;
    function update() {
      frame = 0;
      const box = node!.getBoundingClientRect();
      const y = (box.top + box.height / 2) / innerHeight;
      if (y >= .9) locked = false;
      if (y <= .5) locked = true;
      const count = preference.matches || locked ? title.length : Math.floor(title.length * Math.max(0, (.9-y)/.4));
      const tick = Math.round(Math.min(.9,y)*200);
      letters.forEach((letter,index) => {
        const i = index % title.length;
        const char = title[i];
        const value = i < count || char === " " ? char : cipher[Math.abs(tick*(i+3)+i*7)%cipher.length];
        if (letter.textContent !== value) letter.textContent = value;
      });
    }
    function schedule() { if (!frame) frame = requestAnimationFrame(update); }
    update();
    window.addEventListener("scroll",schedule,{passive:true});
    window.addEventListener("resize",schedule);
    preference.addEventListener("change",schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll",schedule);
      window.removeEventListener("resize",schedule);
      preference.removeEventListener("change",schedule);
    };
  }, []);
  return <div className="featured-marquee"><h2 ref={heading} id="selected-title" aria-label={title}>
    <span className="display-track" aria-hidden="true">{[0,1,2].map(group =>
      <span className="display-group" key={group}>{[0,1,2].map(copy =>
        <span className="display-word" key={copy}>{Array.from(title,(char,i) =>
          <span className="display-slot" key={i}><span className="display-metric">{char}</span><span data-glyph="">{char}</span></span>
        )}</span>
      )}</span>
    )}</span>
  </h2></div>;
}
