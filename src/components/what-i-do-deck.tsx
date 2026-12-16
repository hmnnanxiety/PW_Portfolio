"use client";

import { useEffect, useRef, useState } from "react";
import "@/styles/what-i-do-deck.css";
import { Folder } from "./reactbits/Folder";
import { AnimatedContent } from "./reactbits/AnimatedContent";
import { CapabilityEmblem } from "./capability-emblem";

import { useReducedMotion } from "./use-reduced-motion";

const capabilities = [
  {
    title: "Web/Full-Stack",
    summary:
      "I connect interfaces to APIs and databases, from travel guides to searchable public datasets.",
    skills: ["React", "TypeScript", "Next.js"],
    emblem: 0,
  },
  {
    title: "Creative Engineering",
    summary:
      "I use code to turn data and gestures into interactive graphics, simulations, and web experiments.",
    skills: ["Three.js", "Python", "WebGL"],
    emblem: 2,
  },
  {
    title: "Motion & 3D",
    summary:
      "I edit event films and build animated titles, stage visuals, and 3D sequences for live shows.",
    skills: ["After Effects", "Blender", "Video editing"],
    emblem: 1,
  },
  {
    emblem: 3,
    title: "UI/UX & Design",
    summary:
      "I use Figma to work through layouts, prototype interactions, and design components for the web.",
    skills: ["Figma", "Prototyping", "UI components"],
  },
];

export function WhatIDoDeck() {
  const desk = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const [width, setWidth] = useState(1120);
  const [mode, setMode] = useState<"closed" | "preview" | "pinned">("closed");
  const open = reduced || mode !== "closed";
  const columns = width >= 950 ? 4 : width >= 500 ? 2 : 1;
  const pocket = Math.min(434, width * 0.93);
  // Reserve space above the hinge for each row of scaled papers.
  const gap = columns === 1 ? 24 : 32;
  const paper = Math.min(pocket * 0.54 * 1.13, width / columns - gap);
  const clearance = ((paper * 1.22 + gap) * 4) / columns - pocket * 0.45 + 28;
  const section = useRef<HTMLElement>(null);
  useEffect(() => {
    const element = section.current!;
    const observer = new IntersectionObserver(
      ([entry]) => {
        element.toggleAttribute("data-emblems-running", entry.isIntersecting);
      },
      { rootMargin: "120px" },
    );
    observer.observe(element);
    const resize = new ResizeObserver(([entry]) =>
      setWidth(entry.contentRect.width),
    );
    resize.observe(desk.current!);
    return () => {
      observer.disconnect();
      resize.disconnect();
    };
  }, []);
  return (
    <section
      ref={section}
      id="services"
      className="what-deck"
      aria-labelledby="services-title"
    >
      <AnimatedContent>
        <header id="skills">
          <h2 id="services-title">What I Do.</h2>
          <p>
            I build interfaces, turn public data into tools, and edit films and
            motion graphics for live events.
          </p>
        </header>
      </AnimatedContent>
      <AnimatedContent>
        <div
          className="capability-stage"
          ref={desk}
          style={{ paddingTop: columns === 4 || open ? clearance : 60 }}
          onPointerLeave={(e) => {
            if (
              e.pointerType === "mouse" &&
              !e.currentTarget.querySelector(":focus-visible")
            )
              setMode((m) => (m === "preview" ? "closed" : m));
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget))
              setMode((m) => (m === "preview" ? "closed" : m));
          }}
          onKeyDown={(e) => {
            if (e.key === "Escape") {
              e.currentTarget
                .querySelector<HTMLElement>("[aria-expanded]")
                ?.focus({ preventScroll: true });
              setMode("closed");
            }
          }}
        >
          <div
            className="folder-anchor"
            onPointerEnter={(e) => {
              if (e.pointerType === "mouse" && columns === 4 && !open)
                setMode("preview");
            }}
            onFocus={(e) => {
              if (!open && e.target.matches(":focus-visible"))
                setMode("preview");
            }}
          >
            <Folder
              className="cap-folder"
              key={String(reduced)}
              variant="solid"
              mode="flap"
              tabPosition="left"
              size={pocket / 224}
              stageWidth={width}
              label="Capabilities"
              color="#B3302C"
              paperColor="#FFF4DC"
              open={open}
              onToggle={() => setMode(mode === "pinned" ? "closed" : "pinned")}
              onOpenChange={(value) => setMode(value ? "pinned" : "closed")}
              onItemClick={() => setMode("pinned")}
              draggable={columns === 4 && !reduced}
              intro={!reduced}
              tilt={reduced ? 0 : 0.5}
              items={capabilities.map(
                ({ title, summary, skills, emblem }, i) => ({
                  title,
                  content: (
                    <article className="cap-paper">
                      <span className="what-index">0{i + 1}</span>
                      <CapabilityEmblem index={emblem} />
                      <h3 id={`capability-${i}`}>{title}</h3>
                      <p>{summary}</p>
                      <ul>
                        {skills.map((skill) => (
                          <li key={skill}>{skill}</li>
                        ))}
                      </ul>
                    </article>
                  ),
                }),
              )}
            />
          </div>
        </div>
      </AnimatedContent>
    </section>
  );
}
