"use client";

import { LogoLoop } from "./reactbits/LogoLoop";
import { useState } from "react";
import { useReducedMotion } from "@/components/use-reduced-motion";
import { collaborators } from "@/content/collaborators";
import "@/styles/logo-strip.css";

const logos = collaborators.map(({ label, image }) => ({
  src: image!,
  alt: label,
  title: label,
}));
export function LogoStrip() {
  const [override, setOverride] = useState<boolean | null>(null);
  const reduced = useReducedMotion();
  const paused = reduced || override;
  return (
    <div
      role="group"
      className="shell logo-strip"
      aria-labelledby="collaborator-title"
      data-paused={paused ?? false}
    >
      <div className="logo-heading">
        <h2 id="collaborator-title">Teams &amp; clients I&apos;ve work with</h2>
        <button
          type="button"
          className="logo-pause"
          aria-label={paused ? "Resume logo marquee" : "Pause logo marquee"}
          onClick={() => setOverride(!paused)}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="currentColor"
            aria-hidden="true"
          >
            <path
              d={
                paused
                  ? "M3 1.5 12 7 3 12.5Z"
                  : "M3 2h2.5v10H3zm5.5 0H11v10H8.5z"
              }
            />
          </svg>
        </button>
      </div>
      <div className="client-loops" data-preset="spotlight">
        {[0, 1].map((row) => (
          <LogoLoop
            key={row}
            logos={logos.slice(row * 4, row * 4 + 4)}
            direction={row ? "right" : "left"}
            speed={paused ? 0 : 120}
            logoHeight={44}
            gap={96}
            focus={0.7}
            muted={0.4}
            step
            labels="hover"
            fadeOut
            scaleOnHover={false}
            draggable={!paused}
          />
        ))}
      </div>
    </div>
  );
}
