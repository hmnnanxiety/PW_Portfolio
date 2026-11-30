"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useTransition,
  type ComponentProps,
  type ReactNode,
} from "react";

const Navigate = createContext<((href: string) => void) | null>(null);

export function MotionLink(props: ComponentProps<typeof Link>) {
  const navigate = useContext(Navigate);
  return (
    <Link
      {...props}
      onNavigate={(event) => {
        if (
          !navigate ||
          typeof props.href !== "string" ||
          !props.href.startsWith("/") ||
          new URL(props.href, location.href).pathname === location.pathname ||
          matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          return;
        event.preventDefault();
        navigate(props.href);
      }}
    />
  );
}

export function RouteCurtain({ children }: { children: ReactNode }) {
  const curtain = useRef<HTMLDivElement>(null);
  const sequence = useRef(0);
  const router = useRouter();
  const path = usePathname();
  const [pending, start] = useTransition();

  useEffect(() => {
    function release() {
      sequence.current++;
      curtain.current?.removeAttribute("data-cover");
    }
    if (!pending) release();
    window.addEventListener("popstate", release);
    window.addEventListener("pageshow", release);
    return () => {
      window.removeEventListener("popstate", release);
      window.removeEventListener("pageshow", release);
    };
  }, [path, pending]);

  async function navigate(href: string) {
    const el = curtain.current;
    if (!el) return router.push(href);
    const ticket = ++sequence.current;
    el.setAttribute("data-cover", "");
    // Flush the CSS transition before waiting for the last strip to settle.
    el.getBoundingClientRect();
    await Promise.allSettled(
      el
        .getAnimations({ subtree: true })
        .map((animation) => animation.finished),
    );
    if (sequence.current === ticket) start(() => router.push(href));
  }
  return (
    <Navigate.Provider value={navigate}>
      {children}
      <div className="route-curtain" ref={curtain} aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </div>
    </Navigate.Provider>
  );
}
