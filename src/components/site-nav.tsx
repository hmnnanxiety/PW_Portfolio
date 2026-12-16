"use client";

import { Magnet } from "./reactbits/Magnet";
import { documentTop } from "./observe-layout";
import { MotionLink as Link } from "@/components/route-curtain";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import "@/styles/site-nav.css";

const sections = [
  ["services", "Services"],
  ["selected-work", "Work"],
  ["catalog", "Catalog"],
] as const;
const destinations = [...sections, ["contact", "Contact"]] as const;
const foldBuffer = 12;

export function SiteNav({ brand }: { brand: ReactNode }) {
  const path = usePathname();
  const Anchor = path === "/" ? "a" : Link;
  const home = path === "/" ? "" : "/";
  const currentLabel = useRef<HTMLSpanElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const masthead = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    const header = masthead.current;
    const label = currentLabel.current;
    if (!header || path !== "/") return;

    const root = document.documentElement;
    const hero = document.querySelector<HTMLElement>(".portfolio-hero");
    const targets = destinations.flatMap(([id]) => {
      const section = document.getElementById(id);
      return section ? [section] : [];
    });
    const navigation = performance.getEntriesByType("navigation")[0] as
      PerformanceNavigationTiming | undefined;
    const targetAtHash = () =>
      targets.find((target) => `#${target.id}` === window.location.hash);
    let landing =
      navigation?.type === "back_forward" ? undefined : targetAtHash();
    let compact: boolean | undefined;
    let frame = 0;

    let threshold = 0,
      heroEnd = Infinity,
      marker = 0,
      pageHeight = 0;
    const positions = new Map<HTMLElement, number>();
    let lastActive: string | undefined;
    function measure() {
      threshold = header!.offsetHeight;
      heroEnd = hero ? documentTop(hero) + hero.offsetHeight : Infinity;
      marker = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 2;
      pageHeight = root.scrollHeight;
      targets.forEach((t) => positions.set(t, documentTop(t)));
    }
    measure();
    function update() {
      frame = 0;
      const heroBottom = heroEnd - window.scrollY;

      // The return threshold sits above the fold threshold in the document.
      const next = heroBottom <= threshold + (compact ? foldBuffer : 0);
      if (next !== compact) {
        compact = next;
        header!.dataset.compact = String(compact);
      }

      const current = targets.findLast(
        (target) => positions.get(target)! - scrollY <= marker,
      );
      const bottom = window.scrollY + window.innerHeight >= pageHeight - 2;
      const destination = targets.find(
        (target) => "#" + target.id === window.location.hash,
      );
      const destinationTop = destination
        ? positions.get(destination)! - scrollY
        : undefined;
      const destinationVisible =
        destinationTop !== undefined &&
        destinationTop >= marker - 5 &&
        destinationTop < window.innerHeight;
      const active = bottom
        ? destinationVisible
          ? destination!.id
          : "contact"
        : (current?.id ?? "");
      if (active !== lastActive) {
        lastActive = active;
        if (label)
          label.textContent =
            destinations.find(([id]) => id === active)?.[1] ?? "";
        const contact = header!.querySelector(".contact-pill");
        if (active === "contact")
          contact?.setAttribute("aria-current", "location");
        else contact?.removeAttribute("aria-current");
      }
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update);
    }

    update();
    const initial = window.requestAnimationFrame(() => {
      header.dataset.ready = "";
    });
    // A direct anchor can move as the Services stack enhances its layout.
    function alignLanding() {
      if (landing && "#" + landing.id === window.location.hash) {
        const top = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
        const position = landing.getBoundingClientRect().top;
        const remainingScroll =
          root.scrollHeight - window.innerHeight - window.scrollY;
        if (position < top - 1 || (position > top + 1 && remainingScroll > 1)) {
          landing.scrollIntoView({ block: "start", behavior: "instant" });
        }
      }
      schedule();
    }
    function onHashChange() {
      landing = targetAtHash();
      schedule();
    }
    const layout = new ResizeObserver(() => {
      measure();
      alignLanding();
    });
    const stack = document.querySelector(".services-stack");
    if (stack) layout.observe(stack);
    function releaseLanding() {
      landing = undefined;
    }
    window.addEventListener("wheel", releaseLanding, { passive: true });
    window.addEventListener("touchmove", releaseLanding, { passive: true });
    window.addEventListener("pointerdown", releaseLanding);
    window.addEventListener("keydown", releaseLanding);
    if (hero) layout.observe(hero);
    layout.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("scrollend", alignLanding);
    window.addEventListener("pageshow", schedule);
    return () => {
      window.cancelAnimationFrame(frame);
      window.cancelAnimationFrame(initial);
      layout.disconnect();
      window.removeEventListener("wheel", releaseLanding);
      window.removeEventListener("touchmove", releaseLanding);
      window.removeEventListener("pointerdown", releaseLanding);
      window.removeEventListener("keydown", releaseLanding);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("hashchange", onHashChange);
      window.removeEventListener("scrollend", alignLanding);
      window.removeEventListener("pageshow", schedule);
      if (label) label.textContent = "";
      header.querySelector(".contact-pill")?.removeAttribute("aria-current");
      delete header.dataset.ready;
      delete header.dataset.compact;
    };
  }, [path]);

  useEffect(() => {
    if (!menuOpen) return;
    function closeOutside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !masthead.current?.contains(event.target)
      ) {
        setMenuOpen(false);
      }
    }
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        trigger.current?.focus();
      }
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("keydown", onEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("keydown", onEscape);
    };
  }, [menuOpen]);

  function selectSection(id: string) {
    if (!menuOpen) return;
    setMenuOpen(false);
    if (path === "/") {
      requestAnimationFrame(() =>
        document.getElementById(id)?.focus({ preventScroll: true }),
      );
    }
  }

  return (
    <header ref={masthead} className="masthead">
      <nav
        className="masthead-inner"
        aria-label="Main navigation"
        data-menu-open={menuOpen}
      >
        {brand}
        <span
          ref={currentLabel}
          className="masthead-current"
          aria-hidden="true"
        />
        <button
          ref={trigger}
          className="masthead-menu"
          type="button"
          aria-expanded={menuOpen}
          aria-controls="masthead-links"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span aria-hidden="true" className="masthead-menu-icon">
            <i />
            <i />
          </span>
          Menu
        </button>
        <div className="masthead-links" id="masthead-links">
          <div className="primary-nav">
            {[
              ["/", "Home"],
              ["/work", "Work"],
              ["/about", "About"],
            ].map(([href, label]) => (
              <Magnet key={href} padding={24} magnetStrength={5}>
                <Link
                  href={href}
                  aria-current={
                    path === href ||
                    (href === "/work" && path.startsWith("/work/"))
                      ? "page"
                      : undefined
                  }
                  onClick={() => setMenuOpen(false)}
                >
                  {label}
                </Link>
              </Magnet>
            ))}
          </div>
          <Magnet wrapperClassName="contact-magnet" padding={32} magnetStrength={5}>
            <Anchor
              href={`${home}#contact`}
              className="contact-pill"
              onClick={() => selectSection("contact")}
            >
              Get in touch
            </Anchor>
          </Magnet>
        </div>
      </nav>
    </header>
  );
}
