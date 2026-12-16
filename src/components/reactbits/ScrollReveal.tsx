"use client";

import { useImperativeHandle, useRef, type ReactNode, type Ref } from "react";

export type RevealHandle = { paint: (progress: number) => void };
type RevealEffect = "rise" | "scale" | "flip" | "fade";
interface RevealLook {
  effect: RevealEffect;
  masked: boolean;
  baseOpacity: number;
  blur: number;
  offset: number;
  highlightColor: string;
}
const clamp01 = (value: number) => Math.min(Math.max(value, 0), 1);
const smooth = (value: number) => value * value * (3 - 2 * value);
const easeOut = (value: number) => 1 - Math.pow(1 - value, 3);
const easeBack = (value: number, overshoot: number) => {
  const shifted = value - 1;
  return (
    1 +
    (overshoot + 1) * shifted * shifted * shifted +
    overshoot * shifted * shifted
  );
};
const glowAt = (t: number) =>
  t <= 0 || t >= 1
    ? 0
    : t < 0.35
      ? smooth(t / 0.35)
      : 1 - smooth((t - 0.35) / 0.65);

const paintPiece = (piece: HTMLElement, t: number, look: RevealLook) => {
  let reveal = t;
  let fadeIn = t;
  let motion = "";
  if (look.effect === "rise") {
    reveal = easeOut(t);
    fadeIn = clamp01(reveal * 1.25);
    if (reveal < 1) {
      motion = look.masked
        ? `translateY(${((1 - reveal) * 100).toFixed(2)}%) translateY(${((1 - reveal) * 0.2).toFixed(3)}em)`
        : `translateY(${((1 - reveal) * 0.8).toFixed(3)}em)`;
    }
  } else if (look.effect === "flip") {
    reveal = easeBack(t, 1.2);
    fadeIn = clamp01(t * 2);
    if (t < 1)
      motion = `perspective(6em) rotateX(${((1 - reveal) * 90).toFixed(2)}deg)`;
  } else if (look.effect === "scale") {
    reveal = easeBack(t, 1.6);
    fadeIn = clamp01(t * 1.6);
    if (t < 1) motion = `scale(${(0.35 + 0.65 * reveal).toFixed(4)})`;
  }
  if (look.highlightColor) fadeIn = Math.max(fadeIn, clamp01(t / 0.35));
  const settle = clamp01(reveal);
  const lift = look.offset * (1 - settle);
  piece.style.opacity =
    t >= 1
      ? ""
      : (look.baseOpacity + (1 - look.baseOpacity) * fadeIn).toFixed(3);
  piece.style.transform = [
    lift ? `translateY(${lift.toFixed(2)}px)` : "",
    motion,
  ]
    .filter(Boolean)
    .join(" ");
  piece.style.filter =
    look.blur && settle < 1
      ? `blur(${(look.blur * (1 - settle)).toFixed(2)}px)`
      : "";
  if (look.highlightColor) {
    const glow = glowAt(t);
    piece.style.color =
      glow > 0.002
        ? `color-mix(in srgb, ${look.highlightColor} ${(glow * 100).toFixed(1)}%, currentColor)`
        : "";
  }
};

// Scrub the authored inline markup without splitting the embedded widgets.
export function ScrollReveal({
  children,
  ref,
  preset,
  stagger = 0.2,
  baseOpacity = 0,
  enableBlur = false,
  highlight = true,
}: {
  children: ReactNode;
  ref: Ref<RevealHandle>;
  preset: "highlight";
  stagger?: number;
  baseOpacity?: number;
  highlight?: boolean;
  enableBlur?: boolean;
}) {
  const paragraph = useRef<HTMLParagraphElement>(null);
  useImperativeHandle(ref, () => {
    const words = Array.from(
      paragraph.current!.querySelectorAll<HTMLElement>("[data-intro-word]"),
    );
    const look: RevealLook = {
      effect: "fade",
      masked: false,
      baseOpacity,
      blur: enableBlur ? 4 : 0,
      offset: 0,
      highlightColor: highlight ? "var(--infrared-stop-4)" : "",
    };
    const last = new Float32Array(words.length).fill(-1);
    return {
      paint(progress) {
        paragraph.current?.setAttribute("data-painted", "");
        const span = 0.5;
        const playhead = progress * (span + (words.length - 1) * stagger);
        words.forEach((word, i) => {
          const t = clamp01((playhead - i * stagger) / span);
          if (last[i] === t) return;
          last[i] = t;
          paintPiece(word, t, look);
        });
      },
    };
  }, [enableBlur, stagger, baseOpacity, highlight]);
  return (
    <p ref={paragraph} data-reveal={preset} className="relative min-w-0">
      {children}
    </p>
  );
}
