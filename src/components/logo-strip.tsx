"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/components/use-reduced-motion";
import { collaborators, type Collaborator } from "@/content/collaborators";
import "@/styles/logo-strip.css";

function LogoTrack({
  entries,
  reverse = false,
}: {
  entries: Collaborator[];
  reverse?: boolean;
}) {
  return (
    <div className="logo-row" data-reverse={reverse}>
      <div className="logo-track">
        {[false, true].map((copy) => (
          <ul
            className="logo-group"
            role="list"
            key={String(copy)}
            data-copy={copy}
            aria-hidden={copy || undefined}
          >
            {entries.map(({ label, image }) => (
              <li className="logo-slot" key={label}>
                {image ? (
                  <span className="logo-image">
                    <Image
                      src={image}
                      alt={copy ? "" : label}
                      fill
                      sizes="128px"
                    />
                  </span>
                ) : (
                  label
                )}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function LogoStrip() {
  const root = useRef<HTMLElement>(null);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const middle = Math.ceil(collaborators.length / 2);

  useEffect(() => {
    const section = root.current;
    if (!section || reduced) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          section.dataset.revealed = "";
          section.dataset.visible = "";
        } else {
          delete section.dataset.visible;
        }
      },
      { threshold: 0.12 },
    );
    observer.observe(section);
    return () => {
      observer.disconnect();
      delete section.dataset.visible;
      delete section.dataset.revealed;
    };
  }, [reduced]);

  return (
    <section
      ref={root}
      className="shell logo-strip"
      aria-labelledby="collaborator-title"
      data-paused={paused}
    >
      <header className="logo-heading">
        <h2 id="collaborator-title">Teams &amp; collaborators</h2>
        <button
          type="button"
          className="quiet-button logo-pause"
          onClick={() => setPaused(!paused)}
        >
          {paused ? "Resume marquee" : "Pause marquee"}
        </button>
      </header>
      <div className="logo-viewport">
        <LogoTrack entries={collaborators.slice(0, middle)} />
        <LogoTrack entries={collaborators.slice(middle)} reverse />
      </div>
    </section>
  );
}
