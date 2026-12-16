import type { CSSProperties, ReactNode } from "react";

/**
 * Depth layer for mouse-hover parallax.
 *
 * The host page (hero-reel-player.tsx) writes `--reel-x` and `--reel-y` (-1..1) on the
 * wrapper element. This is a plain CSS variable read, not a transition or keyframe, so it
 * stays compatible with Remotion rendering: in Studio and in renders the variables are
 * undefined and fall back to 0, giving a still layer.
 */
export const Parallax: React.FC<{
  depth: number;
  fill?: boolean;
  style?: CSSProperties;
  children: ReactNode;
}> = ({ depth, fill = false, style, children }) => (
  <div
    style={{
      ...(fill ? { position: "absolute", inset: 0 } : null),
      translate: `calc(var(--reel-x, 0) * ${depth}px) calc(var(--reel-y, 0) * ${depth}px)`,
      ...style,
    }}
  >
    {children}
  </div>
);
