"use client";

import dynamic from "next/dynamic";
import {
  Component,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from "react";
import { useReducedMotion } from "./use-reduced-motion";

const Scene = dynamic(() => import("./rose-scene"), { ssr: false });

export type RoseTimeline = { entry: number; bloom: number };

class RoseBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function BloomingRoseBackdrop({
  progress,
}: {
  progress: RefObject<RoseTimeline>;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(false);
  const [active, setActive] = useState(false);
  const reduced = useReducedMotion();
  useEffect(() => {
    const rose = host.current!;
    let near = false;
    const sync = () => {
      const eligible =
        near &&
        !document.hidden &&
        document.documentElement.hasAttribute("data-home-introduced");
      if (eligible) setLoaded(true);
      setActive(eligible);
    };
    const observer = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting;

        sync();
      },
      { rootMargin: "0px" },
    );
    observer.observe(rose);
    window.addEventListener("portfolio-loader-change", sync);
    document.addEventListener("visibilitychange", sync);
    return () => {
      window.removeEventListener("portfolio-loader-change", sync);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, []);
  return (
    <div className="rose-backdrop" ref={host} aria-hidden="true">
      {loaded && (
        <RoseBoundary>
          <Scene active={active} reduced={reduced} progress={progress} />
        </RoseBoundary>
      )}
    </div>
  );
}
