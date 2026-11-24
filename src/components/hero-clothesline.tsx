"use client";

import gsap from "gsap";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useId, useRef, useState, type CSSProperties } from "react";
import { useReducedMotion } from "@/components/use-reduced-motion";
import type { ImageAsset } from "@/lib/project-schema";
import "@/styles/hero-clothesline.css";

export type HeroProject = {
  slug: string;
  title: string;
  label: string;
  detail: string | null;
  cover: ImageAsset;
};

function ProjectBadge({
  project,
  priority,
}: {
  project: HeroProject;
  priority: boolean;
}) {
  const reducedMotion = useReducedMotion();
  const [flipped, setFlipped] = useState(false);
  const [turning, setTurning] = useState(false);
  const targetFace = useRef(false);
  const hinge = useRef<HTMLDivElement>(null);
  const rotor = useRef<HTMLDivElement>(null);
  const turn = useRef<gsap.core.Timeline | null>(null);
  const details = useId();

  useEffect(() => {
    const card = rotor.current;
    const hanger = hinge.current;
    if (!card || !hanger || !reducedMotion) return;
    turn.current?.progress(1);
    gsap.set(card, { rotateY: targetFace.current ? 180 : 0 });
    gsap.set(hanger, { rotation: 0 });
  }, [reducedMotion]);

  useEffect(
    () => () => {
      turn.current?.kill();
    },
    [],
  );

  function flip() {
    const card = rotor.current;
    const hanger = hinge.current;
    if (!card || !hanger) return;
    const next = !targetFace.current;
    targetFace.current = next;
    setFlipped(next);
    turn.current?.kill();

    if (reducedMotion) {
      gsap.set(card, { rotateY: next ? 180 : 0 });
      gsap.set(hanger, { rotation: 0 });
      setTurning(false);
      return;
    }

    setTurning(true);
    const direction = next ? 1 : -1;
    turn.current = gsap
      .timeline({ onComplete: () => setTurning(false) })
      .to(
        card,
        { rotateY: next ? 180 : 0, duration: 0.62, ease: "power2.inOut" },
        0,
      )
      .to(
        hanger,
        { rotation: direction * 3.2, duration: 0.25, ease: "power2.out" },
        0,
      )
      .to(hanger, {
        rotation: direction * -1.1,
        duration: 0.22,
        ease: "sine.inOut",
      })
      .to(hanger, { rotation: 0, duration: 0.2, ease: "power2.out" });
  }

  return (
    <li
      className="clothesline-badge"
      data-flipped={flipped}
      data-turning={turning && !reducedMotion}
    >
      <div className="badge-hinge" ref={hinge}>
        <span className="badge-tether" aria-hidden="true" />
        <span className="badge-clip" aria-hidden="true" />
        <div className="badge-case">
          <button
            className="badge-toggle"
            type="button"
            aria-expanded={flipped}
            aria-controls={details}
            aria-label={`${flipped ? "Show cover for" : "Show details for"} ${project.title}`}
            onClick={flip}
          />
          <div className="badge-preview">
            <div className="badge-turn" ref={rotor}>
              <div
                className="badge-face badge-cover"
                aria-hidden={flipped}
                inert={flipped}
              >
                <div className="badge-art">
                  <Image
                    src={project.cover.src}
                    alt={project.cover.alt}
                    width={project.cover.width}
                    height={project.cover.height}
                    unoptimized={project.cover.src.startsWith(
                      "/portfolio-media/",
                    )}
                    sizes="(max-width: 680px) 44vw, (max-width: 1150px) 22vw, 240px"
                    preload={priority}
                  />
                </div>
                <div className="badge-caption">
                  <span>{project.label}</span>
                  <h2>{project.title}</h2>
                </div>
                <span aria-hidden="true" className="badge-flip-glyph">
                  ↻
                </span>
              </div>
              <div
                id={details}
                className="badge-face badge-details"
                aria-hidden={!flipped}
                inert={!flipped || (turning && !reducedMotion)}
              >
                <span className="badge-discipline">{project.label}</span>
                <h2>{project.title}</h2>
                {project.detail && <p>{project.detail}</p>}
                <Link className="badge-project" href={`/work/${project.slug}`}>
                  View project
                </Link>
                <span aria-hidden="true" className="badge-flip-glyph">
                  ↻
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
}

export function HeroClothesline({ projects }: { projects: HeroProject[] }) {
  if (!projects.length) return null;
  return (
    <div className="shell hero-clothesline">
      <ul
        className="clothesline-grid"
        role="list"
        aria-label="Featured projects"
        data-count={projects.length}
        style={{ "--badge-count": projects.length } as CSSProperties}
      >
        {projects.map((project, index) => (
          <ProjectBadge
            key={project.slug}
            project={project}
            priority={index === 0}
          />
        ))}
      </ul>
      <div className="designer-pointer" aria-hidden="true">
        <i />
        <span>Dimas</span>
      </div>
    </div>
  );
}
