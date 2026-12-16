"use client";

import { useEffect, useRef } from "react";
import { buildColoramaCanvasLUT } from "@/lib/colorama-ramp";
import { observeLayout } from "./observe-layout";

const lifetime = 430;
type Point = {
  x: number;
  y: number;
  time: number;
  speed: number;
  start: boolean;
};

export function HeroCursorTint() {
  const surface = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = surface.current!;
    const context = canvas.getContext("2d");
    if (!context) return;
    const ctx = context;
    const hero = canvas.parentElement!;
    const disabled = matchMedia(
      "(pointer: coarse), (prefers-reduced-motion: reduce)",
    );
    const lut = buildColoramaCanvasLUT(256);
    const colors = Array.from(
      { length: 256 },
      (_, i) =>
        "rgb(" + lut[i * 4] + " " + lut[i * 4 + 1] + " " + lut[i * 4 + 2] + ")",
    );
    const points: Point[] = [];
    let frame = 0,
      top = 0,
      left = 0;
    let pointerX = 0,
      pointerY = 0,
      tracking = false;

    function draw(time: number) {
      frame = 0;
      const last = points.at(-1);
      if (last && tracking) {
        const dt = Math.max(1, time - last.time);
        const follow = 1 - Math.exp(-dt / 26);
        const dx = pointerX - last.x,
          dy = pointerY - last.y;
        const distance = Math.hypot(dx, dy);
        if (distance > 0.65) {
          const speed = Math.min(1, (distance * follow) / dt / 2.4);
          points.push({
            x: last.x + dx * follow,
            y: last.y + dy * follow,
            time,
            speed: last.speed * 0.48 + speed * 0.52,
            start: false,
          });
        }
      }
      while (points.length && time - points[0].time >= lifetime) points.shift();
      // Clear in backing-store pixels, then paint in CSS pixels.
      ctx.resetTransform();
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(0.6, 0, 0, 0.6, 0, 0);
      // Bound the entire layer's opacity in CSS, even where strokes cross.
      for (let i = 1; i < points.length; i++) {
        const p = points[i];
        if (p.start) continue;
        const life = Math.max(0, 1 - (time - p.time) / lifetime);
        const index = Math.round(40 + life ** 2 * (64 + p.speed * 85));
        ctx.globalAlpha = life ** 1.5;
        ctx.lineWidth = (2.5 + p.speed * 42) * life;
        ctx.strokeStyle = colors[index];
        ctx.beginPath();
        ctx.moveTo(points[i - 1].x, points[i - 1].y);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
      }
      if (points.length) frame = requestAnimationFrame(draw);
    }

    function move(event: PointerEvent) {
      if (disabled.matches || event.pointerType === "touch") return;
      pointerX = event.clientX - left;
      pointerY = event.pageY - top;
      if (!tracking || !points.length) {
        points.push({
          x: pointerX,
          y: pointerY,
          speed: 0,
          time: performance.now(),
          start: true,
        });
      }
      tracking = true;
      if (!frame) frame = requestAnimationFrame(draw);
    }

    function leave() {
      tracking = false;
    }
    function reset() {
      leave();
      cancelAnimationFrame(frame);
      frame = 0;
      points.length = 0;
      canvas.width = canvas.height = 0;
    }
    function measure() {
      if (disabled.matches) {
        reset();
        return;
      }
      const rect = hero.getBoundingClientRect();
      const width = Math.round(rect.width * 0.6);
      const height = Math.round(rect.height * 0.6);
      left = rect.left;
      top = rect.top + window.scrollY;
      if (canvas.width === width && canvas.height === height) return;
      reset();
      canvas.width = width;
      canvas.height = height;
      ctx.globalCompositeOperation = "source-over";
      ctx.lineCap = "round";
    }
    const unmeasure = observeLayout([hero], measure);
    disabled.addEventListener("change", measure);
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    hero.addEventListener("pointercancel", leave);
    return () => {
      unmeasure();
      disabled.removeEventListener("change", measure);
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      hero.removeEventListener("pointercancel", leave);
      reset();
    };
  }, []);

  return (
    <canvas ref={surface} className="hero-cursor-tint" aria-hidden="true" />
  );
}
