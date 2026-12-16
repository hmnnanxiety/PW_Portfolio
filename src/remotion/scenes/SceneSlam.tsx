import {
  AbsoluteFill,
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "../reel-config";
import { Parallax } from "../Parallax";

/** One oversized word that slides up out of an overflow-hidden mask. */
const Word: React.FC<{ text: string; color: string; delay: number }> = ({
  text,
  color,
  delay,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const rise = spring({
    frame,
    fps,
    delay,
    config: { damping: 14, stiffness: 180 },
  });

  return (
    <div
      style={{
        overflow: "hidden",
        visibility: frame <= delay ? "hidden" : "visible",
        fontSize: 196,
        fontWeight: 700,
        lineHeight: 0.9,
        letterSpacing: "-0.045em",
        whiteSpace: "nowrap",
        color,
        // Extra room so the spring overshoot is not clipped by the mask.
        padding: "0.2em 0.05em 0.14em 0",
        margin: "-0.2em 0 -0.14em",
      }}
    >
      <div style={{ translate: `0% ${(1 - rise) * 118}%` }}>{text}</div>
    </div>
  );
};

export const SceneSlam: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const pop = spring({
    frame,
    fps,
    delay: 2,
    config: { damping: 12, stiffness: 100 },
  });
  const spin = interpolate(frame, [0, 65], [-120, 130], {
    easing: Easing.bezier(0.2, 0.7, 0.2, 1),
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 150px 0 130px",
      }}
    >
      <Parallax depth={14}>
        <Word text="VISUALS." color={COLORS.paper} delay={4} />
        <Word text="MOTION." color={COLORS.coral} delay={12} />
        <Word text="SYSTEMS." color={COLORS.paper} delay={20} />
      </Parallax>

      <Parallax depth={34}>
        {/* Coral square with a 4-point star cut out of it (negative space). */}
        <svg
          width={420}
          height={420}
          viewBox="0 0 36 36"
          style={{ display: "block", scale: pop, rotate: `${spin}deg` }}
        >
          <path
            fill={COLORS.coral}
            fillRule="evenodd"
            d="M4 4h28v28H4z M18 6Q19 17 30 18Q19 19 18 30Q17 19 6 18Q17 17 18 6Z"
          />
        </svg>
      </Parallax>
    </AbsoluteFill>
  );
};
