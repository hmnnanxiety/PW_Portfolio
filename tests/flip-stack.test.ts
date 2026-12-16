import assert from "node:assert/strict";
import test from "node:test";
import {
  activeFolder,
  flipProgress,
  folderPose,
  folderScrollTop,
} from "../src/components/flip-stack-math";

test("progress runs 0 to 1 across the sticky runway and clamps outside it", () => {
  const height = 3400;
  const viewport = 1000;
  assert.equal(flipProgress(500, height, viewport), 0);
  assert.equal(flipProgress(0, height, viewport), 0);
  assert.equal(flipProgress(-1200, height, viewport), 0.5);
  assert.equal(flipProgress(-2400, height, viewport), 1);
  assert.equal(flipProgress(-9000, height, viewport), 1);
  assert.equal(flipProgress(-10, 1000, 1000), 0);
});

test("the next folder takes over once the current one is about 65% flipped", () => {
  assert.equal(activeFolder(0, 3), 0);
  assert.equal(activeFolder(0.6, 3), 0);
  assert.equal(activeFolder(0.7, 3), 1);
  assert.equal(activeFolder(2.7, 3), 3);
  assert.equal(activeFolder(3, 3), 3);
  assert.equal(activeFolder(-1, 3), 0);
});

test("each tab jumps to the scroll position where its folder is in front", () => {
  const runwayTop = 1800;
  const height = 3400;
  const viewport = 1000;
  for (let index = 0; index <= 3; index++) {
    const scrollTop = folderScrollTop(runwayTop, height, viewport, index, 3);
    const progress = flipProgress(runwayTop - scrollTop, height, viewport);
    assert.equal(activeFolder(progress * 3, 3), index);
    assert.ok(Math.abs(index - progress * 3) < 1e-9);
  }
  assert.equal(folderScrollTop(runwayTop, height, viewport, 0, 3), runwayTop);
});

test("queued folders step forward, the front folder rests, flipped folders fall away", () => {
  const front = folderPose(0, false, true);
  assert.equal(
    front.transform,
    "perspective(1400px) translate3d(0, 0px, 0) rotateX(0deg) scale(1)",
  );
  assert.equal(front.opacity, "1");
  assert.equal(front.pointerEvents, "auto");

  const queued = folderPose(2, false, false);
  assert.equal(
    queued.transform,
    "perspective(1400px) translate3d(0, -36px, 0) rotateX(0deg) scale(0.95)",
  );
  assert.equal(queued.opacity, "1");
  assert.equal(queued.pointerEvents, "none");

  const half = folderPose(-0.5, false, true);
  assert.match(half.transform, /translate3d\(0, 47\.5px, 0\) rotateX\(-34deg\)/);
  assert.ok(Number(half.opacity) > 0 && Number(half.opacity) < 1);
  assert.equal(half.pointerEvents, "auto");
  assert.equal(half.hidden, false);

  const gone = folderPose(-1, false, false);
  assert.equal(gone.opacity, "0");
  assert.equal(gone.hidden, true);
  assert.equal(gone.pointerEvents, "none");
});

test("queued and flipped folders are never translucent mid-stack", () => {
  for (const slot of [0.25, 0.5, 1, 1.5, 2, 3])
    assert.equal(folderPose(slot, false, false).opacity, "1");
});

test("reduced motion never tilts and hides flipped folders instantly", () => {
  for (const slot of [0, 1, 2, 3])
    assert.doesNotMatch(
      folderPose(slot, true, slot === 0).transform,
      /rotateX\((?!0deg)/,
    );
  const flipped = folderPose(-1, true, false);
  assert.equal(flipped.hidden, true);
  assert.equal(flipped.opacity, "0");
  assert.doesNotMatch(flipped.transform, /rotateX\((?!0deg)/);
});
