"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatedContent } from "./reactbits/AnimatedContent";
import { BorderGlow } from "./reactbits/BorderGlow";
import { CatalogCard } from "@/components/project-catalog";
import { MotionLink } from "@/components/route-curtain";
import type { Project } from "@/lib/project-schema";
import "@/styles/project-catalog-marquee.css";

const baseSpeed = 20;

export function HomeProjectShowcase({ projects }: { projects: Project[] }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [repeats, setRepeats] = useState([1, 1]);
  const paired = projects.length > 1;
  const columns = [
    projects.filter((_, index) => index % 2 === 0),
    projects.filter((_, index) => index % 2 === 1),
  ];

  useEffect(() => {
    const root = section.current;
    const viewport = stage.current;
    if (!root || !viewport || !paired) return;

    const motion = matchMedia(
      "(min-width: 768px) and (prefers-reduced-motion: no-preference)",
    );
    const tracks = Array.from(
      viewport.querySelectorAll<HTMLElement>(".catalog-marquee-track"),
      (element) => ({
        element,
        column: element.parentElement!,
        cycle: element.querySelector<HTMLElement>(".catalog-marquee-cycle")!,
        original: element.querySelector<HTMLElement>(".catalog-marquee-set")!,
        length: 0,
        offset: 0,
        speed: 1,
        hovered: false,
      }),
    );

    let frame = 0;
    let visible = false;
    let previousTime = 0;
    let previousScroll = window.scrollY;
    let boost = 0;
    let stageHeight = 0;

    function measure() {
      if (!motion.matches || paused || !viewport) return;
      stageHeight = viewport.clientHeight;
      const copies = tracks.map((track) => {
        const original = track.original.offsetHeight;
        track.length = track.cycle.offsetHeight;
        return original > 0
          ? Math.max(1, Math.ceil(stageHeight / original))
          : 1;
      });
      setRepeats((current) =>
        copies.every((copies, index) => copies === current[index])
          ? current
          : copies,
      );
    }

    function animate(time: number) {
      frame = 0;
      if (!visible || !motion.matches || paused || document.hidden) return;

      const elapsed = previousTime
        ? Math.min((time - previousTime) / 1000, 0.05)
        : 0;
      const scroll = window.scrollY;
      const velocity = elapsed
        ? Math.abs(scroll - previousScroll) / elapsed
        : 0;
      const targetBoost = Math.min(150, velocity * 0.15);
      boost += (targetBoost - boost) * (1 - Math.exp(-elapsed / 0.2));
      previousScroll = scroll;
      previousTime = time;

      tracks.forEach((track, index) => {
        if (!stageHeight || track.length < stageHeight) return;
        const targetSpeed = track.hovered ? 0 : 1;
        track.speed +=
          (targetSpeed - track.speed) * (1 - Math.exp(-elapsed / 0.1));
        if (track.hovered && track.speed < 0.01) track.speed = 0;
        track.offset =
          (track.offset + elapsed * (baseSpeed + boost) * track.speed) %
          track.length;
        const y = index === 0 ? -track.offset : track.offset - track.length;
        track.element.style.transform = `translate3d(0, ${y}px, 0)`;
      });
      frame = requestAnimationFrame(animate);
    }

    function syncFrame() {
      cancelAnimationFrame(frame);
      frame = 0;
      previousTime = 0;
      previousScroll = window.scrollY;
      boost = 0;
      if (visible && motion.matches && !paused && !document.hidden)
        frame = requestAnimationFrame(animate);
    }

    const bounds = new ResizeObserver(measure);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncFrame();
    });
    function syncMotion() {
      root?.toggleAttribute("data-motion", motion.matches);
      if (motion.matches && !paused) measure();
      else
        tracks.forEach(({ element }) =>
          element.style.removeProperty("transform"),
        );
      syncFrame();
    }

    const unbind = tracks.map((track) => {
      const enter = () => {
        track.hovered = true;
      };
      const leave = () => {
        track.hovered = false;
      };
      track.hovered = track.column.matches(":hover");
      track.column.addEventListener("mouseenter", enter);
      track.column.addEventListener("mouseleave", leave);
      bounds.observe(track.original);
      bounds.observe(track.cycle);
      return () => {
        track.column.removeEventListener("mouseenter", enter);
        track.column.removeEventListener("mouseleave", leave);
      };
    });
    bounds.observe(viewport);
    intersection.observe(viewport);
    motion.addEventListener("change", syncMotion);
    document.addEventListener("visibilitychange", syncFrame);
    syncMotion();

    return () => {
      cancelAnimationFrame(frame);
      bounds.disconnect();
      intersection.disconnect();
      unbind.forEach((remove) => remove());
      motion.removeEventListener("change", syncMotion);
      document.removeEventListener("visibilitychange", syncFrame);
      tracks.forEach(({ element }) =>
        element.style.removeProperty("transform"),
      );
    };
  }, [paired, paused]);

  if (!projects.length) return null;

  return (
    <section
      ref={section}
      className="home-project-showcase"
      id="catalog"
      aria-labelledby="catalog-heading"
      data-paused={paused}
    >
      <AnimatedContent>
        <header className="catalog-marquee-header">
          <h2 id="catalog-heading">
            Project catalog<span>.</span>
          </h2>
          <div className="catalog-marquee-controls">
            {paired && (
              <button
                className="catalog-marquee-pause"
                type="button"
                onClick={() => setPaused(!paused)}
              >
                {paused ? "Resume motion" : "Pause motion"}
              </button>
            )}
            <MotionLink
              className="quiet-button catalog-marquee-cta"
              href="/work"
            >
              <span className="sr-only">View all work</span>
              <span className="catalog-marquee-cta-window" aria-hidden="true">
                <span>View all work [→]</span>
                <span>View all work [→]</span>
              </span>
            </MotionLink>
          </div>
        </header>
      </AnimatedContent>
      <AnimatedContent>
        <div
          ref={stage}
          className="catalog-marquee-stage"
          onFocusCapture={(event) => {
            const target = event.target;
            if (
              paused ||
              !section.current?.hasAttribute("data-motion") ||
              !target.matches(":focus-visible")
            )
              return;
            setPaused(true);
            requestAnimationFrame(() =>
              target.scrollIntoView({ block: "nearest" }),
            );
          }}
        >
          {columns.map(
            (items, column) =>
              items.length > 0 && (
                <div className="catalog-marquee-column" key={column}>
                  <div className="catalog-marquee-track">
                    {[0, 1].map((cycle) => (
                      <div
                        className="catalog-marquee-cycle"
                        key={cycle}
                        data-copy={cycle === 1}
                      >
                        {Array.from(
                          { length: repeats[column] },
                          (_, repeat) => {
                            const duplicate = cycle === 1 || repeat > 0;
                            return (
                              <ul
                                className="catalog-marquee-set"
                                key={repeat}
                                data-copy={duplicate}
                                aria-hidden={duplicate || undefined}
                                role="list"
                              >
                                {items.map((project) => (
                                  <li key={project.slug}>
                                    <BorderGlow>
                                      <CatalogCard
                                        project={project}
                                        marquee
                                        duplicate={duplicate}
                                      />
                                    </BorderGlow>
                                  </li>
                                ))}
                              </ul>
                            );
                          },
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ),
          )}
        </div>
      </AnimatedContent>
    </section>
  );
}
