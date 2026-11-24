"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "@/components/use-reduced-motion";
import { animateServicesPointer } from "@/components/services-parallax";
import "@/styles/services-stack.css";

const desktop = "(min-width: 800px)";
const layerOffset = 28;
const layerScale = 0.036;

function cardPose(depth: number) {
  return { y: depth * layerOffset, scale: 1 - depth * layerScale };
}

function animateStack(
  root: HTMLDivElement,
  list: HTMLOListElement,
  slots: HTMLLIElement[],
  offset: number,
  viewport: number,
  cardHeight: number,
) {
  const entry = Math.min(200, viewport * 0.26);
  const step = gsap.utils.clamp(230, 320, viewport * 0.35);
  const handoff = step * 0.76;
  const travel = (slots.length - 1) * step + step * 0.58;
  const total = entry + travel;
  const timeline = gsap.timeline({ paused: true });
  const holdPoints = [
    entry,
    ...slots.slice(1).map((_, index) => entry + (index + 1) * step),
  ];
  const startTimes = holdPoints.slice(1).map((time) => time - handoff);

  root.style.setProperty("--services-offset", `${offset}px`);
  root.style.setProperty(
    "--services-depth",
    `${(slots.length - 1) * layerOffset + 12}px`,
  );
  root.dataset.stacked = "";
  root.style.setProperty("--services-track", `${list.offsetHeight + travel}px`);

  slots.forEach((slot, index) => {
    const wipe = slot.querySelector(".service-wipe");
    const folder = slot.querySelector(".service-card");
    const reveals = slot.querySelectorAll("[data-service-reveal]");
    gsap.set(slot, { ...cardPose(index), zIndex: slots.length - index });
    gsap.set(reveals, { opacity: 0, y: 8 });
    if (index > 0) {
      timeline.fromTo(
        folder,
        { rotateX: 8 },
        {
          rotateX: 0,
          duration: handoff,
          ease: "power2.out",
          immediateRender: false,
        },
        startTimes[index - 1],
      );
    }
    const revealStart =
      index === 0 ? entry * 0.16 : startTimes[index - 1] + handoff * 0.43;
    timeline.to(
      reveals,
      {
        opacity: 1,
        y: 0,
        duration: index === 0 ? entry * 0.62 : handoff * 0.34,
        stagger: index === 0 ? entry * 0.05 : handoff * 0.05,
        ease: "power2.out",
      },
      revealStart,
    );

    for (let previous = 0; previous < index; previous++) {
      timeline.to(
        slot,
        {
          ...cardPose(index - previous - 1),
          duration: handoff,
          ease: "power2.inOut",
        },
        startTimes[previous],
      );
    }

    if (index < slots.length - 1) {
      const start = startTimes[index];
      timeline.fromTo(
        wipe,
        { clipPath: "inset(-24% -5% -12% -5%)" },
        {
          clipPath: "inset(-24% -5% 100% -5%)",
          duration: handoff,
          ease: "power2.inOut",
          immediateRender: false,
        },
        start,
      );
      timeline.to(
        slot,
        {
          y: -cardHeight * 0.68,
          scale: 0.98,
          duration: handoff,
          ease: "power2.inOut",
        },
        start,
      );
      timeline.to(
        slot,
        {
          opacity: 0,
          duration: handoff * 0.47,
          ease: "power1.in",
        },
        start + handoff * 0.53,
      );
    }
  });

  let foreground = -1;
  function render(progress: number) {
    const time = progress * total;
    timeline.seek(time);
    const current = startTimes.findIndex(
      (start) => time < start + handoff * 0.57,
    );
    const next = current === -1 ? slots.length - 1 : current;
    if (next !== foreground) {
      if (foreground !== -1) delete slots[foreground].dataset.foreground;
      slots[next].dataset.foreground = "";
      foreground = next;
    }
  }

  const trigger = ScrollTrigger.create({
    trigger: root,
    start: `top ${offset + entry}px`,
    end: `+=${total}`,
    onUpdate: (self) => render(self.progress),
    onRefresh: (self) => render(self.progress),
  });
  render(trigger.progress);

  function onFocus(event: FocusEvent) {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !target.matches(":focus-visible"))
      return;
    const index = slots.findIndex((slot) => slot.contains(target));
    if (index === -1) return;
    if (index === foreground) {
      const rect = target.getBoundingClientRect();
      if (rect.top >= offset && rect.bottom <= viewport) return;
    }
    // All cards retain their natural tab order. Bring the newly focused card to its hold point.
    window.scrollTo({
      top: trigger.start + holdPoints[index],
      behavior: "instant",
    });
    trigger.update();
  }

  root.addEventListener("focusin", onFocus);
  return () => {
    root.removeEventListener("focusin", onFocus);
    if (foreground !== -1) delete slots[foreground].dataset.foreground;
    delete root.dataset.stacked;
    root.style.removeProperty("--services-offset");
    root.style.removeProperty("--services-depth");
    root.style.removeProperty("--services-track");
  };
}

export function ServicesStack({ children }: { children: ReactNode }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLOListElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;
    const list = listRef.current;
    if (!root || !list || reduceMotion) return;

    gsap.registerPlugin(ScrollTrigger);
    const media = window.matchMedia(desktop);
    const slots = Array.from(list.children) as HTMLLIElement[];
    const cards = slots.map((slot) => slot.firstElementChild as HTMLElement);
    let context: gsap.Context | undefined;
    let frame = 0;
    let layout = "";

    const configure = () => {
      frame = 0;
      const viewport = window.innerHeight;
      const clearance =
        parseFloat(
          getComputedStyle(document.documentElement).scrollPaddingTop,
        ) || 0;
      // Measure each card's intrinsic content even when the stack is occupying a single grid row.
      const tallest = Math.max(...cards.map((card) => card.offsetHeight));
      const depth = (slots.length - 1) * layerOffset + 12;
      const offset = Math.max(clearance, (viewport - tallest - depth) / 2);
      const fits =
        media.matches &&
        slots.length > 1 &&
        tallest + offset + depth + 16 <= viewport;
      const next = fits
        ? `${viewport}:${tallest}:${offset}:${list.offsetWidth}`
        : "";
      if (next === layout) return;
      context?.revert();
      layout = next;
      if (fits) {
        context = gsap.context(
          () => animateStack(root, list, slots, offset, viewport, tallest),
          root,
        );
        ScrollTrigger.refresh();
      }
    };

    function schedule() {
      if (!frame) frame = requestAnimationFrame(configure);
    }

    const observer = new ResizeObserver(schedule);
    cards.forEach((card) => observer.observe(card));
    observer.observe(list);
    window.addEventListener("resize", schedule);
    media.addEventListener("change", schedule);
    configure();

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", schedule);
      media.removeEventListener("change", schedule);
      context?.revert();
    };
  }, [reduceMotion]);

  useEffect(() => {
    const scene = sceneRef.current;
    if (!scene || reduceMotion) return;
    const matches = gsap.matchMedia();
    matches.add("(hover: hover) and (pointer: fine)", () =>
      animateServicesPointer(scene),
    );
    return () => matches.revert();
  }, [reduceMotion]);

  return (
    <div ref={rootRef} className="services-stack">
      <div ref={sceneRef} className="services-stage">
        <div className="services-atmosphere" aria-hidden="true">
          <span />
          <span />
        </div>
        <ol ref={listRef} className="services-stack-list" role="list">
          {children}
        </ol>
      </div>
    </div>
  );
}
