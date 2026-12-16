import { loadFont } from "@remotion/fonts";
import { cancelRender, continueRender, delayRender, staticFile } from "remotion";

/**
 * Only used by Remotion Studio and `remotion render` (via Root.tsx).
 * Inside the Next.js site the font comes from next/font/local instead.
 *
 * The files are copied from src/fonts to public/fonts/eudoxus by
 * scripts/sync-reel-fonts.mjs (run automatically by the reel:* npm scripts).
 */
const weights = [
  ["Light", "300"],
  ["Regular", "400"],
  ["Medium", "500"],
  ["Bold", "700"],
] as const;

const handle = delayRender("Loading Eudoxus Sans");

Promise.all(
  weights.map(([name, weight]) =>
    loadFont({
      family: "Eudoxus Sans",
      url: staticFile(`fonts/eudoxus/EudoxusSans-${name}.ttf`),
      weight,
    }),
  ),
)
  .then(() => continueRender(handle))
  .catch((error) => cancelRender(error));
