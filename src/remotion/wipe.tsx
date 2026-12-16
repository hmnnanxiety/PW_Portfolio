import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";

/** Horizontal run of the diagonal edge, in composition pixels. */
export const SLANT = 360;

export type WipeTiming = {
  /** Frames the leading edge takes to cross the frame. */
  lead: number;
  /** Frames the trailing edge waits after the leading edge starts. */
  gap: number;
  /** Frames the trailing edge takes to cross the frame. */
  trail: number;
};

const DEFAULT_TIMING: WipeTiming = { lead: 14, gap: 8, trail: 14 };

/**
 * Positions of the two diagonal edges of a wipe, as x on the top edge of the frame.
 * Left of `trail` = the new scene, between the edges = the coloured band,
 * right of `lead` = the old scene.
 */
export function wipeEdges(
  frame: number,
  start: number,
  width: number,
  timing: WipeTiming = DEFAULT_TIMING,
) {
  const options = {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.bezier(0.7, 0, 0.2, 1),
  } as const;
  const lead = interpolate(
    frame,
    [start, start + timing.lead],
    [-SLANT, width],
    options,
  );
  const trail = interpolate(
    frame,
    [start + timing.gap, start + timing.gap + timing.trail],
    [-SLANT, width],
    options,
  );
  return { lead, trail };
}

export const bandClip = (trail: number, lead: number, height: number) =>
  `polygon(${trail}px 0px, ${lead}px 0px, ${lead + SLANT}px ${height}px, ${trail + SLANT}px ${height}px)`;

export const leftOfClip = (edge: number, height: number) =>
  `polygon(0px 0px, ${edge}px 0px, ${edge + SLANT}px ${height}px, 0px ${height}px)`;

export const rightOfClip = (edge: number, width: number, height: number) =>
  `polygon(${edge}px 0px, ${width}px 0px, ${width}px ${height}px, ${edge + SLANT}px ${height}px)`;

/** A diagonal band that sweeps across the whole frame. Render it at the root (absolute frame). */
export const Wipe: React.FC<{
  start: number;
  color: string;
  timing?: WipeTiming;
}> = ({ start, color, timing }) => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const { trail, lead } = wipeEdges(frame, start, width, timing);
  return (
    <AbsoluteFill
      style={{
        backgroundColor: color,
        clipPath: bandClip(trail, lead, height),
      }}
    />
  );
};
