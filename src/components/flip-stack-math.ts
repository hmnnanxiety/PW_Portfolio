// Pure maths for the Services filing-cabinet flip stack. No DOM access here, so
// the scroll mapping and the folder poses can be unit-tested.

const PERSPECTIVE = 1400;
/** How far (px) each queued folder sits behind the one in front of it. */
const QUEUE_STEP = 18;
const QUEUE_SHRINK = 0.025;
const FLIP_DEGREES = -68;
const FLIP_DROP = 95;
const FLIP_SHRINK = 0.06;
/** Slot distances below this count as "resting in the front slot". */
const REST = 0.002;

export type FolderPose = {
  transform: string;
  opacity: string;
  pointerEvents: "auto" | "none";
  /** True once a flipped folder is fully gone, so its tab can't be clicked. */
  hidden: boolean;
};

const frame = (y: number, rotateX: number, scale: number) =>
  `perspective(${PERSPECTIVE}px) translate3d(0, ${y}px, 0) rotateX(${rotateX}deg) scale(${scale})`;

/** 0 at the top of the runway, 1 once the sticky stage is about to release. */
export function flipProgress(
  runwayTop: number,
  runwayHeight: number,
  viewportHeight: number,
) {
  const distance = runwayHeight - viewportHeight;
  if (distance <= 1) return 0;
  return Math.min(1, Math.max(0, -runwayTop / distance));
}

/** `scaled` is progress * (folders - 1). The next folder takes over at +0.65. */
export function activeFolder(scaled: number, last: number) {
  return Math.max(0, Math.min(last, Math.floor(scaled + 0.35)));
}

/** Document scroll position at which `index` sits exactly in the front slot. */
export function folderScrollTop(
  runwayDocumentTop: number,
  runwayHeight: number,
  viewportHeight: number,
  index: number,
  last: number,
) {
  const distance = Math.max(0, runwayHeight - viewportHeight);
  return runwayDocumentTop + (last > 0 ? index / last : 0) * distance;
}

/**
 * `slot` is `index - scaled`: > 0 queued behind, 0 in front, < 0 flipped away.
 * `interactive` marks the folder that is currently active, so its project cards
 * stay clickable between two milestones. With `reduced`, folders only ever
 * occupy whole slots and never tilt.
 */
export function folderPose(
  slot: number,
  reduced: boolean,
  interactive: boolean,
): FolderPose {
  const pointerEvents = interactive ? "auto" : "none";
  if (Math.abs(slot) < REST)
    return {
      transform: frame(0, 0, 1),
      opacity: "1",
      pointerEvents: "auto",
      hidden: false,
    };
  if (slot > 0)
    return {
      transform: frame(-slot * QUEUE_STEP, 0, 1 - slot * QUEUE_SHRINK),
      opacity: "1",
      pointerEvents,
      hidden: false,
    };
  if (reduced)
    return {
      transform: frame(0, 0, 1),
      opacity: "0",
      pointerEvents: "none",
      hidden: true,
    };
  const dismiss = Math.min(1, -slot);
  const gone = dismiss >= 0.98;
  return {
    transform: frame(
      dismiss * FLIP_DROP,
      dismiss * FLIP_DEGREES,
      1 - dismiss * FLIP_SHRINK,
    ),
    opacity: gone ? "0" : String(1 - Math.pow(dismiss, 1.6)),
    pointerEvents,
    hidden: gone,
  };
}
