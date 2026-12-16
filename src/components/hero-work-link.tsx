"use client";

import { Magnet } from "./reactbits/Magnet";
import { SlingButton } from "./reactbits/SlingButton";
import { scrollToDocumentY } from "./scroll-controller";

export function HeroWorkLink() {
  function explore() {
    const section = document.getElementById("selected-work");
    if (!section) return;

    const inset =
      parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) ||
      0;
    if (location.hash !== "#selected-work")
      history.pushState(null, "", "#selected-work");
    section.focus({ preventScroll: true });
    scrollToDocumentY(
      window.scrollY + section.getBoundingClientRect().top - inset,
      {
        instant: matchMedia("(prefers-reduced-motion: reduce)").matches,
      },
    );
  }
  return (
    <Magnet padding={48} magnetStrength={3} wrapperClassName="cta-magnet">
      <div className="hero-work-pill">
        <a
          href="#selected-work"
          onClick={(event) => {
            if (
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey
            )
              return;
            event.preventDefault();
            explore();
          }}
        >
          Explore the work
        </a>
        <SlingButton
          size={32}
          ariaLabel="Explore the work"
          padColor="#141413"
          wellColor="#4A1424"
          bandColor="#B3302C"
          accentColor="#EF7A35"
          iconColor="#FFF4DC"
          onSend={explore}
        />
      </div>
    </Magnet>
  );
}
