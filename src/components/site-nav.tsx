"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const sections = [
  ["services", "Services"],
  ["selected-work", "Work"],
  ["about", "About"],
] as const;

export function SiteNav() {
  const path = usePathname();
  const Anchor = path === "/" ? "a" : Link;
  const home = path === "/" ? "" : "/";
  const [active, setActive] = useState("");

  useEffect(() => {
    if (path !== "/") return;
    const targets = [...sections.map(([id]) => id), "contact"]
      .map((id) => document.getElementById(id))
      .filter((target) => target !== null);
    const root = document.documentElement;
    let frame = 0;

    function update() {
      frame = 0;
      const marker =
        (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 2;
      const current = targets.findLast(
        (target) => target.getBoundingClientRect().top <= marker,
      );
      const bottom =
        window.scrollY + window.innerHeight >= root.scrollHeight - 2;
      const destination = targets.find(
        (target) => "#" + target.id === window.location.hash,
      );
      const destinationTop = destination?.getBoundingClientRect().top;
      const destinationVisible =
        destinationTop !== undefined &&
        destinationTop >= marker - 5 &&
        destinationTop < window.innerHeight;
      setActive(
        bottom
          ? destinationVisible
            ? destination!.id
            : "contact"
          : (current?.id ?? ""),
      );
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    schedule();
    const layout = new ResizeObserver(schedule);
    layout.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      layout.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", schedule);
    };
  }, [path]);

  return (
    <>
      <nav className="primary-nav" aria-label="Main navigation">
        {sections.map(([id, label]) => (
          <Anchor
            href={`${home}#${id}`}
            key={id}
            aria-current={
              path === "/" && active === id ? "location" : undefined
            }
          >
            {label}
          </Anchor>
        ))}
      </nav>
      <Anchor
        href={`${home}#contact`}
        className="contact-pill"
        aria-current={
          path === "/" && active === "contact" ? "location" : undefined
        }
      >
        Get in touch
      </Anchor>
    </>
  );
}
