/**
 * Shared constants for the hero reel.
 *
 * `REEL` is read by the Next.js <Player> wrapper. Remotion Root.tsx keeps the same
 * numbers as inline literals on <Composition> so Remotion Studio can edit them.
 * If you change one place, change the other.
 */
export const REEL = {
  id: "HeroReel",
  width: 1680,
  height: 720,
  fps: 30,
  durationInFrames: 180,
  /** Frame shown when the visitor prefers reduced motion (the brand lockup). */
  stillFrame: 150,
} as const;

export const COLORS = {
  obsidian: "#0B0B0C",
  graphite: "#161618",
  coral: "#FF4D4D",
  paper: "#F4F4F2",
  mute: "#9A9AA0",
  line: "#2C2C30",
} as const;

/**
 * Inside the Next.js site, `--font-eudoxus` is defined by next/font/local in the root layout.
 * In Remotion Studio / renders it is undefined, so the fallback "Eudoxus Sans" (loaded in
 * fonts.ts from public/fonts/eudoxus) is used instead.
 */
export const FONT =
  'var(--font-eudoxus, "Eudoxus Sans"), Arial, Helvetica, sans-serif';
