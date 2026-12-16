/**
 * Shared Colorama spectral ramp.
 *
 * One five-stop curve maps greyscale luminance g in [0, 1] to colour. The stops
 * live in CSS (`--colorama-stop-1` … `--colorama-stop-5`, see semantic-theme.css),
 * so the preloader rim and the rose porcelain rim are tuned from one place.
 *
 * Both consumers interpolate piecewise-linearly in sRGB, so the CPU lookup table
 * and the GLSL ramp trace exactly the same curve.
 */

export type Rgb = readonly [number, number, number];

export const COLORAMA_STOP_VARS = [
  "--colorama-stop-1",
  "--colorama-stop-2",
  "--colorama-stop-3",
  "--colorama-stop-4",
  "--colorama-stop-5",
] as const;

/** Fallbacks used on the server or whenever a token is missing or malformed. */
export const COLORAMA_DEFAULT_STOPS = [
  "#4A1424",
  "#B3302C",
  "#EF7A35",
  "#FFCF75",
  "#FFF4DC",
] as const;

function parseHex(value: string): Rgb | null {
  const hex = value.trim().replace(/^#/, "");
  const full = hex.length === 3 ? hex.replace(/./g, (c) => c + c) : hex;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  const n = parseInt(full, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Reads the five stops (0–255 sRGB) from the CSS tokens, falling back per stop. */
export function readColoramaStops(root?: Element): Rgb[] {
  const style =
    typeof document === "undefined"
      ? undefined
      : getComputedStyle(root ?? document.documentElement);
  return COLORAMA_STOP_VARS.map(
    (name, i) =>
      (style && parseHex(style.getPropertyValue(name))) ||
      parseHex(COLORAMA_DEFAULT_STOPS[i])!,
  );
}

/** Samples the ramp at t in [0, 1]; returns sRGB 0–255 (not rounded). */
export function sampleColoramaRamp(t: number, stops: readonly Rgb[]): Rgb {
  const x = Math.min(1, Math.max(0, t)) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x));
  const f = x - i;
  const a = stops[i];
  const b = stops[i + 1];
  return [
    a[0] + (b[0] - a[0]) * f,
    a[1] + (b[1] - a[1]) * f,
    a[2] + (b[2] - a[2]) * f,
  ];
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/**
 * The spectrum is spread over the opaque part of the band; the last fraction is
 * nearly transparent, so ramping all the way to the final stop would waste it.
 */
export const COLORAMA_BAND_RAMP_END = 0.82;

/**
 * Precomputed RGBA lookup table (size × 4 bytes) for the preloader's metaball
 * threshold band. Index i is the band coordinate g = i / (size - 1), where
 * g = 0 is the solid cover and g = 1 is the fully transparent cutout.
 *
 *   - alpha fades smoothly 255 → 0 across the band
 *   - colour eases from `base` (the solid cover) into the spectral ramp
 *
 * Read it as 32-bit words with `new Uint32Array(lut.buffer)` for fast palettes.
 */
export function buildColoramaCanvasLUT(
  size = 256,
  options: { base?: Rgb; stops?: readonly Rgb[] } = {},
): Uint8ClampedArray {
  const base = options.base ?? [11, 11, 15];
  const stops = options.stops ?? readColoramaStops();
  const lut = new Uint8ClampedArray(size * 4);
  for (let i = 0; i < size; i++) {
    const g = size > 1 ? i / (size - 1) : 0;
    const ramp = sampleColoramaRamp(g / COLORAMA_BAND_RAMP_END, stops);
    const mask = smoothstep(0, 0.3, g);
    lut[i * 4] = base[0] + (ramp[0] - base[0]) * mask;
    lut[i * 4 + 1] = base[1] + (ramp[1] - base[1]) * mask;
    lut[i * 4 + 2] = base[2] + (ramp[2] - base[2]) * mask;
    lut[i * 4 + 3] = 255 * (1 - smoothstep(0, 1, g));
  }
  return lut;
}

/** Flat sRGB 0–1 stop colours for the `uColoramaStops` uniform (vec3[5]). */
export function coloramaGlslStops(
  stops: readonly Rgb[] = readColoramaStops(),
): Float32Array {
  return Float32Array.from(
    stops.flatMap(([r, g, b]) => [r / 255, g / 255, b / 255]),
  );
}

/**
 * GLSL for the same ramp. Declares `uColoramaStops` and `coloramaRamp(float g)`,
 * which interpolates in sRGB exactly like `sampleColoramaRamp` and returns a
 * linear-light colour, ready to mix into a three.js `diffuseColor`.
 */
export const COLORAMA_GLSL_RAMP = /* glsl */ `
uniform vec3 uColoramaStops[5];
vec3 coloramaSrgbToLinear(vec3 c) {
  return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c));
}
vec3 coloramaRamp(float g) {
  float x = clamp(g, 0.0, 1.0) * 4.0;
  int i = int(min(floor(x), 3.0));
  vec3 c = mix(uColoramaStops[i], uColoramaStops[i + 1], x - float(i));
  return coloramaSrgbToLinear(c);
}
// Add the obsidian shadow anchor without changing Heatwave's five color stops.
vec3 infraredRamp(float g) {
  vec3 base = coloramaSrgbToLinear(vec3(11.,11.,15.) / 255.);
  return mix(base,coloramaRamp((g - .2) / .8),smoothstep(0.,.2,g));
}
`;
