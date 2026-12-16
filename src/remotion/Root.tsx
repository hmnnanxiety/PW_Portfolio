import { Composition } from "remotion";
import "./fonts";
import { HeroReel } from "./HeroReel";

// Metadata is kept inline on <Composition> so Remotion Studio can edit it.
// Keep these numbers in sync with REEL in reel-config.ts (used by the Next.js Player).
export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="HeroReel"
      component={HeroReel}
      durationInFrames={180}
      fps={30}
      width={1680}
      height={720}
    />
  );
};
