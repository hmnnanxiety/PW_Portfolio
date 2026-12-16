"use client";

import dynamic from "next/dynamic";
import { Component, type ReactNode } from "react";

const Stage = dynamic(() => import("./ribbon-scene"), { ssr: false });

class StageBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    document
      .querySelector(".hero-ribbon")
      ?.setAttribute("data-ready", "fallback");
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HeroRibbonStage() {
  return (
    <div aria-hidden="true" className="hero-ribbon">
      <StageBoundary>
        <Stage />
      </StageBoundary>
    </div>
  );
}
