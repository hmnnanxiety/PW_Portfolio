import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Hud } from "./Hud";
import { COLORS, FONT } from "./reel-config";
import { SceneCards } from "./scenes/SceneCards";
import { SceneMatrix } from "./scenes/SceneMatrix";
import { SceneSlam } from "./scenes/SceneSlam";
import { leftOfClip, rightOfClip, Wipe, wipeEdges } from "./wipe";

/**
 * 6-second seamless loop (180 frames @ 30fps, 1680x720 = 21:9).
 *
 *   Scene 1  frames   0-65   kinetic typography slam
 *   Scene 2  frames  55-125  diagonal checkerboard + floating cards
 *   Scene 3  frames 115-180  wireframe matrix + "dimeees." lockup
 *
 * Scenes overlap; diagonal wipes (drawn last, on top) hide the hand-offs. The final wipe
 * ends on pure obsidian, which is exactly what frame 0 starts from, so the loop is clean.
 */
export const HeroReel: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();

  const intoScene2 = wipeEdges(frame, 48, width);
  const intoScene3 = wipeEdges(frame, 106, width);
  const outToBlack = wipeEdges(frame, 156, width, {
    lead: 12,
    gap: 6,
    trail: 12,
  });

  return (
    <AbsoluteFill
      style={{
        backgroundColor: COLORS.obsidian,
        fontFamily: FONT,
        overflow: "hidden",
      }}
    >
      <Sequence name="Scene 1 - Kinetic slam" from={0} durationInFrames={65}>
        <SceneSlam />
      </Sequence>

      <AbsoluteFill style={{ clipPath: leftOfClip(intoScene2.trail, height) }}>
        <Sequence
          name="Scene 2 - Checkerboard and cards"
          from={55}
          durationInFrames={70}
        >
          <SceneCards />
        </Sequence>
      </AbsoluteFill>

      <AbsoluteFill style={{ clipPath: leftOfClip(intoScene3.trail, height) }}>
        <AbsoluteFill
          style={{ clipPath: rightOfClip(outToBlack.trail, width, height) }}
        >
          <Sequence
            name="Scene 3 - Wireframe matrix and lockup"
            from={115}
            durationInFrames={65}
          >
            <SceneMatrix />
          </Sequence>
        </AbsoluteFill>
      </AbsoluteFill>

      <Hud />

      <Wipe start={48} color={COLORS.coral} />
      <Wipe start={106} color={COLORS.coral} />
      <Wipe
        start={156}
        color={COLORS.coral}
        timing={{ lead: 12, gap: 6, trail: 12 }}
      />
    </AbsoluteFill>
  );
};
