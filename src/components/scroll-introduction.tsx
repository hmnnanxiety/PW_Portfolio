"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { documentTop, observeLayout } from "./observe-layout";
import { BloomingRoseBackdrop } from "./blooming-rose-backdrop";
import { ScrollReveal, type RevealHandle } from "./reactbits/ScrollReveal";
import { IntroOrb } from "./intro-orb";
import "@/styles/editorial-intro.css";

const sprites = [
  "1000011000011000011000011",
  "1000011000111001111010010",
  "0010001010100010101000100",
  "0010000100111110010000100",
];
const raw = [
  [3, 8],
  [10, 4],
  [17, 12],
  [28, 5],
  [34, 19],
  [23, 28],
  [12, 25],
  [5, 19],
  [19, 21],
];
const clustered = [
  [5, 8],
  [10, 6],
  [8, 13],
  [25, 8],
  [31, 11],
  [27, 15],
  [13, 23],
  [17, 28],
  [20, 23],
];
const glyphs = ["#", "</>", "{}", "=>", "01"];

function Words({ text }: { text: string }) {
  return text.split(" ").map((word, index) => (
    <span key={index}>
      {index > 0 && " "}
      <span data-intro-word>{word}</span>
    </span>
  ));
}

function Pair({
  label,
  kind,
  children,
}: {
  label: string;
  kind: string;
  children: ReactNode;
}) {
  return (
    <span className={"intro-pair " + kind}>
      <span
        className="intro-label"
        data-intro-word={
          kind === "motion" || kind === "data" ? true : undefined
        }
      >
        {kind === "motion" || kind === "data" ? label : <Words text={label} />}
      </span>{" "}
      <span className="intro-widget" data-intro-word aria-hidden="true">
        <i>(</i>
        {children}
        <i>)</i>
      </span>
    </span>
  );
}

function useCycle(active: boolean, delay: number, length: number) {
  const [index, setIndex] = useState(0);
  useEffect(() => {
    if (!active) return;
    const timer = window.setInterval(
      () => setIndex((i) => (i + 1) % length),
      delay,
    );
    return () => clearInterval(timer);
  }, [active, delay, length]);
  return active ? index : 0;
}

export function ScrollIntroduction() {
  const reveal = useRef<RevealHandle>(null);
  const roseTimeline = useRef({ entry: 0, bloom: 0 });
  const section = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);
  const [hover, setHover] = useState(false);
  useEffect(() => {
    const pref = matchMedia("(prefers-reduced-motion: reduce)");
    const root = section.current;
    if (!root) return;
    let frame = 0;
    let top = 0,
      entryDistance = 1,
      distance = 1,
      painted = -1;
    function paint() {
      frame = 0;
      if (!root?.isConnected) return;
      const progress =
        pref.matches || distance <= 1
          ? 1
          : Math.max(0, Math.min(1, (window.scrollY - top) / distance));
      const offset = window.scrollY - top;
      roseTimeline.current.entry = pref.matches
        ? 1
        : Math.max(0, Math.min(1, 1 + offset / entryDistance));
      roseTimeline.current.bloom = pref.matches
        ? 0.55
        : distance > 1
          ? progress
          : Math.max(0, Math.min(1, offset / entryDistance));
      if (progress === painted) return;
      painted = progress;
      reveal.current?.paint(progress);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(paint);
    }
    const unmeasure = observeLayout([root, root.firstElementChild!], () => {
      top = documentTop(root);
      entryDistance = Math.max(1, window.innerHeight * 0.92);
      distance = root.offsetHeight - root.firstElementChild!.clientHeight;
      schedule();
    });
    function onScroll() {
      if (!pref.matches) schedule();
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", schedule);
    pref.addEventListener("change", schedule);
    let visible = false;
    const sync = () => setActive(visible && !pref.matches && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
    observer.observe(root);
    pref.addEventListener("change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      unmeasure();
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", schedule);
      pref.removeEventListener("change", schedule);
      pref.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  const pixels = sprites[useCycle(active, 700, sprites.length)];
  const cluster = useCycle(active, hover ? 700 : 1400, 2);
  const code = glyphs[useCycle(active, 1500, glyphs.length)];
  return (
    <section
      className="editorial-intro story-runway"
      aria-label="Introduction"
      ref={section}
      data-active={active}
    >
      <div className="story-stage">
        <BloomingRoseBackdrop progress={roseTimeline} />
        <ScrollReveal
          ref={reveal}
          preset="highlight"
          stagger={0.2}
          baseOpacity={0}
          enableBlur={false}
          highlight
        >
          <Words text="I spend my time across" />{" "}
          <Pair label="Motion & Video" kind="motion">
            <svg width="36" height="36" viewBox="0 0 36 36">
              <path
                fillRule="evenodd"
                d="M4 4h28v28H4z M18 6Q19 17 30 18Q19 19 18 30Q17 19 6 18Q17 17 18 6Z"
              />
            </svg>
          </Pair>{" "}
          <Words text="and" />{" "}
          <Pair label="Graphic Design" kind="graphic">
            <span className="pixel-matrix">
              {Array.from(pixels, (v, i) => (
                <b key={i} style={{ opacity: v === "1" ? 1 : 0.09 }} />
              ))}
            </span>
          </Pair>
          <Words text=", while digging into" />{" "}
          <span
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
          >
            <Pair label="Data Science" kind="data">
              <svg width="38" height="34" viewBox="0 0 38 34">
                {raw.map(([x, y], i) => (
                  <g
                    key={i}
                    style={{
                      transform: cluster
                        ? "translate(" +
                          (clustered[i][0] - x) +
                          "px," +
                          (clustered[i][1] - y) +
                          "px)"
                        : undefined,
                    }}
                  >
                    <line x1={x} y1={y} x2={x + 4} y2={y - 3} />
                    <circle cx={x} cy={y} r="2" />
                  </g>
                ))}
              </svg>
            </Pair>
          </span>{" "}
          <Words text="and" />{" "}
          <Pair label="UI/UX Design" kind="ux">
            <IntroOrb active={active} />
          </Pair>{" "}
          <Words text="to build things that make sense—backed by my work as a" />{" "}
          <Pair label="Developer" kind="dev">
            <span className="code-window">
              <b key={code}>{code}</b>
            </span>
          </Pair>
          <span data-intro-word>.</span>
        </ScrollReveal>
      </div>
    </section>
  );
}
