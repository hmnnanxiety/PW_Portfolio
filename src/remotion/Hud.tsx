import {
  AbsoluteFill,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "./reel-config";

/** Corner labels and timecode that give the reel its After Effects look. */
export const Hud: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const scene = frame < 58 ? 1 : frame < 114 ? 2 : 3;
  const seconds = String(Math.floor(frame / fps)).padStart(2, "0");
  const frames = String(frame % fps).padStart(2, "0");

  const pill = {
    padding: "8px 16px",
    borderRadius: 999,
    backgroundColor: "rgba(11, 11, 12, 0.78)",
    color: COLORS.paper,
    fontSize: 20,
    fontWeight: 500,
    letterSpacing: "0.2em",
    textTransform: "uppercase",
  } as const;

  return (
    <AbsoluteFill
      style={{
        padding: 36,
        justifyContent: "space-between",
        opacity: interpolate(frame, [0, 8, 164, 174], [0, 1, 1, 0], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span style={pill}>
          <span style={{ color: COLORS.coral }}>●</span> dimeees / motion reel
        </span>
        <span style={pill}>{`0${scene} / 03`}</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between" }}>
        <span style={pill}>Software · Data · Motion</span>
        <span style={{ ...pill, fontVariantNumeric: "tabular-nums" }}>
          {`00:${seconds}:${frames}`}
        </span>
      </div>
    </AbsoluteFill>
  );
};
