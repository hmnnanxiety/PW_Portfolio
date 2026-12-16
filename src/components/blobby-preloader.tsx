"use client";

import { useEffect, useRef, useState } from "react";
import { setLoaderScrollLock } from "./scroll-controller";
import { liquidWipe } from "./liquid-wipe";
import { buildColoramaCanvasLUT } from "@/lib/colorama-ramp";
import "@/styles/blobby-preloader.css";

const flower =
  Array.from({ length: 160 }, (_, i) => {
    const a = (i * Math.PI) / 80,
      r = 48 + 5 * Math.cos(8 * a);
    return (
      (i ? "L" : "M") +
      (82 + r * Math.cos(a)).toFixed(2) +
      " " +
      (169 + r * Math.sin(a)).toFixed(2)
    );
  }).join("") + "Z";
const sparkle =
  "M0 -17 Q3 -4 12 -2 Q18 0 12 3 Q3 6 2 15 Q0 20 -2 15 Q-5 5 -13 2 Q-18 0 -13 -2 Q-4 -5 -2 -15 Q0 -20 0 -17Z";

export function BlobbyPreloader() {
  const dialog = useRef<HTMLDialogElement>(null),
    canvas = useRef<HTMLCanvasElement>(null),
    counter = useRef<HTMLOutputElement>(null);
  const [done, setDone] = useState(false);
  useEffect(() => {
    const el = dialog.current;
    const surface = canvas.current;
    if (!el || !surface || done) return;
    // Navigating back to Home within the same document retains the route curtain.
    if (document.documentElement.hasAttribute("data-home-introduced")) {
      surface.width = surface.height = 0;
      const skip = requestAnimationFrame(() => setDone(true));
      return () => cancelAnimationFrame(skip);
    }
    const inputs = new AbortController();
    const guard = { capture: true, passive: false, signal: inputs.signal };
    const preventScroll = (event: Event) => event.preventDefault();
    const scrollKeys = new Set([
      " ",
      "ArrowUp",
      "ArrowDown",
      "PageUp",
      "PageDown",
      "Home",
      "End",
    ]);
    window.addEventListener("wheel", preventScroll, guard);
    window.addEventListener("touchmove", preventScroll, guard);
    window.addEventListener(
      "keydown",
      (event) => {
        if (scrollKeys.has(event.key)) event.preventDefault();
      },
      guard,
    );
    el.showModal();
    setLoaderScrollLock(true);
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const start = performance.now();
    let fonts = false,
      alive = true,
      frame = 0,
      wipeStart = -1;
    let draw: ReturnType<typeof liquidWipe> | undefined;
    const lut = buildColoramaCanvasLUT(256);
    const prepare = window.setTimeout(() => {
      if (!preference.matches && !draw) draw = liquidWipe(surface, lut);
    }, 80);
    document.fonts.ready.then(() => {
      if (alive) fonts = true;
    });
    function finish() {
      document.documentElement.dataset.homeIntroduced = "";
      setDone(true);
    }
    function tick(now: number) {
      const reduced = preference.matches;
      if (wipeStart < 0) {
        const elapsed = now - start;
        const ready =
          fonts && document.querySelector(".hero-heatwave[data-ready]");
        // A missing WebGL context or stalled asset must never strand the page.
        const progress = Math.min(
          ready || elapsed >= 3500 ? 100 : 98,
          Math.floor(
            100 * (1 - (1 - Math.min(1, elapsed / (reduced ? 220 : 900))) ** 2),
          ),
        );
        counter.current!.textContent = String(progress).padStart(2, "0");
        if (progress === 100) {
          wipeStart = now;
          document.documentElement.dataset.heroEnterAt = String(now);
          window.dispatchEvent(new Event("portfolio:hero-enter"));
          el!.dataset.wiping = "";
          if (!reduced && !draw) draw = liquidWipe(surface!, lut);
        }
      }
      if (wipeStart >= 0) {
        const t = now - wipeStart;
        if (reduced) {
          el!.style.opacity = String(Math.max(0, 1 - t / 200));
          if (t >= 200) {
            finish();
            return;
          }
        } else {
          draw?.(Math.min(t, 1100));
          if (t >= 1100) {
            finish();
            return;
          }
        }
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => {
      clearTimeout(prepare);
      alive = false;
      cancelAnimationFrame(frame);
      draw = undefined;
      surface.width = surface.height = 0;
      el.close();
      inputs.abort();
      setLoaderScrollLock(false);
    };
  }, [done]);
  if (done) return null;
  return (
    <dialog
      className="blobby-loader"
      ref={dialog}
      aria-label="Loading portfolio"
      onCancel={(e) => {
        e.preventDefault();
        document.documentElement.dataset.homeIntroduced = "";
        setDone(true);
      }}
    >
      <canvas ref={canvas} aria-hidden="true" />
      <svg className="loader-cast" viewBox="0 0 260 280" aria-hidden="true">
        <defs>
          {["primary", "secondary", "accent"].map((key) => (
            <radialGradient
              id={"loader-" + key}
              key={key}
              cx="32%"
              cy="24%"
              r="85%"
            >
              <stop stopColor="#fff" />
              <stop offset=".43" stopColor={"var(--loader-blob-" + key + ")"} />
              <stop offset="1" stopColor="#808086" />
            </radialGradient>
          ))}
        </defs>
        <g className="pillow">
          <path
            fill="url(#loader-secondary)"
            d="M138 48 C156 45 174 53 191 48 C217 41 225 52 221 76 C218 94 227 114 216 126 C204 139 184 128 165 132 C138 137 124 127 129 105 C134 80 119 53 138 48Z"
          />
          <g fill="#111">
            <circle cx="157" cy="82" r="2.6" />
            <circle cx="184" cy="80" r="2.6" />
          </g>
          <path
            d="M168 90q5 -3 9 -1"
            fill="none"
            stroke="#111"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </g>
        <g className="flower">
          <path d={flower} fill="url(#loader-primary)" />
          <g fill="#111">
            <circle cx="66" cy="163" r="3" />
            <circle cx="94" cy="160" r="3" />
          </g>
          <path
            d="M76 171q7 8 14 -2"
            fill="none"
            stroke="#111"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
        {[
          [105, 50, 0.58],
          [239, 103, 0.8],
        ].map(([x, y, s], i) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <path
              className={"spark spark-" + i}
              fill="url(#loader-accent)"
              d={sparkle}
            />
          </g>
        ))}
      </svg>
      <div className="loader-count">
        <output aria-hidden="true" ref={counter}>
          00
        </output>
        <span>Loading</span>
      </div>
    </dialog>
  );
}
