import assert from "node:assert/strict";
import test from "node:test";
import {
  COLORAMA_DEFAULT_STOPS,
  COLORAMA_GLSL_RAMP,
  buildColoramaCanvasLUT,
  coloramaGlslStops,
  readColoramaStops,
  sampleColoramaRamp,
} from "../src/lib/colorama-ramp";

test("without a DOM the stops fall back to the default tokens", () => {
  const stops = readColoramaStops();
  assert.equal(stops.length, 5);
  assert.deepEqual(stops, [
    [0x4a, 0x14, 0x24],
    [0xb3, 0x30, 0x2c],
    [0xef, 0x7a, 0x35],
    [0xff, 0xcf, 0x75],
    [0xff, 0xf4, 0xdc],
  ]);
  assert.equal(COLORAMA_DEFAULT_STOPS.length, 5);
});

test("the ramp hits every stop exactly and clamps outside 0..1", () => {
  const stops = readColoramaStops();
  stops.forEach((stop, i) =>
    assert.deepEqual(sampleColoramaRamp(i / 4, stops), stop),
  );
  assert.deepEqual(sampleColoramaRamp(-1, stops), stops[0]);
  assert.deepEqual(sampleColoramaRamp(2, stops), stops[4]);
});

test("the canvas LUT starts solid obsidian, ends transparent and fades monotonically", () => {
  const lut = buildColoramaCanvasLUT(256);
  assert.equal(lut.length, 256 * 4);
  assert.deepEqual(Array.from(lut.slice(0, 4)), [11, 11, 15, 255]);
  assert.equal(lut[255 * 4 + 3], 0);
  for (let i = 1; i < 256; i++)
    assert.ok(lut[i * 4 + 3] <= lut[(i - 1) * 4 + 3], `alpha rises at ${i}`);
});

test("the LUT carries a spectral rim between the cover and the cutout", () => {
  const lut = buildColoramaCanvasLUT(256);
  const mid = 100 * 4;
  const spread =
    Math.max(lut[mid], lut[mid + 1], lut[mid + 2]) -
    Math.min(lut[mid], lut[mid + 1], lut[mid + 2]);
  assert.ok(spread > 60, "mid-band colour should be saturated, not grey");
});

test("the GLSL ramp and its uniform share the same five stops", () => {
  const flat = coloramaGlslStops();
  assert.equal(flat.length, 15);
  assert.ok(Math.abs(flat[0] - 0x4a / 255) < 1e-6);
  assert.match(COLORAMA_GLSL_RAMP, /uniform vec3 uColoramaStops\[5\]/);
  assert.match(COLORAMA_GLSL_RAMP, /vec3 coloramaRamp\(float g\)/);
});
