import { Easing, interpolate } from "remotion";
import { buildColoramaCanvasLUT } from "@/lib/colorama-ramp";

const ease = Easing.bezier(0.25, 0.1, 0.25, 1);

// Each field sample stores the instant its summed Gaussian density crosses 0.52.
// The periodic tile avoids recomputing contributions from neighboring drops per frame.
// `lut` is the shared Colorama band table: index 0 is the solid obsidian cover, the last
// index is the transparent cutout, and the entries between carry the spectral rim.
export function liquidWipe(
  canvas: HTMLCanvasElement,
  lut: Uint8ClampedArray = buildColoramaCanvasLUT(256),
) {
  const ctx = canvas.getContext("2d", { alpha: true });
  if (!ctx) return (time: number) => {
    canvas.style.backgroundColor = "var(--infrared-obsidian)";
    canvas.style.opacity = String(1 - ease(Math.min(1, time / 1100)));
  };
  const bands = new Uint32Array(lut.buffer, lut.byteOffset, lut.length >> 2);
  const lastBand = bands.length - 1;
  const palette = new Uint32Array(256);
  let rgba: Uint32Array;
  const tileSize = 64;
  const tile = new Float32Array(tileSize * tileSize);
  for (let y = 0; y < tileSize; y++)
    for (let x = 0; x < tileSize; x++) {
      let field = 0;
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const dx = x / tileSize - 0.5 - i,
            dy = y / tileSize - 0.5 - j;
          field += Math.exp(-10 * (dx * dx + dy * dy));
        }
      tile[y * tileSize + x] = Math.log(0.52 / field);
    }
  let thresholds = new Uint8Array(0),
    pixels: ImageData;
  function resize() {
    const w = innerWidth,
      h = innerHeight;
    const res = 0.5;
    canvas.width = Math.max(1, Math.round(w * res));
    canvas.height = Math.max(1, Math.round(h * res));
    pixels = ctx!.createImageData(canvas.width, canvas.height);
    rgba = new Uint32Array(pixels.data.buffer);
    thresholds = new Uint8Array(rgba.length);
    const spacing = Math.max(40, Math.min(w, h) / 8) * res;
    const radius = Math.hypot(canvas.width, canvas.height) / 2;
    for (let y = 0, k = 0; y < canvas.height; y++)
      for (let x = 0; x < canvas.width; x++, k++) {
        const dx = x - canvas.width / 2,
          dy = y - canvas.height / 2;
        const u =
          Math.floor((((dx + dy) * Math.SQRT1_2) / spacing + 0.5) * 64) & 63;
        const v =
          Math.floor((((dy - dx) * Math.SQRT1_2) / spacing + 0.5) * 64) & 63;
        thresholds[k] = Math.min(
          252,
          Math.max(
            2,
            Math.round(
              255 *
                (0.006 +
                  (0.78 * Math.hypot(dx, dy)) / radius +
                  0.09 * tile[v * 64 + u]),
            ),
          ),
        );
      }
  }
  resize();
  return (time: number) => {
    if (
      canvas.width !== Math.round(innerWidth * 0.5) ||
      canvas.height !== Math.round(innerHeight * 0.5)
    )
      resize();
    const level = interpolate(time, [0, 1100], [0, 1], {
      easing: ease,
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    });
    for (let threshold = 0; threshold < palette.length; threshold++) {
      const field = 0.5 + level - threshold / 255;
      const u = Math.max(0, Math.min(1, (field - 0.47) / 0.06));
      palette[threshold] =
        time === 0 ? bands[0] : time >= 1100 ? 0 : bands[Math.round(u * lastBand)];
    }
    for (let i = 0; i < rgba.length; i++) rgba[i] = palette[thresholds[i]];
    ctx.putImageData(pixels, 0, 0);
  };
}
