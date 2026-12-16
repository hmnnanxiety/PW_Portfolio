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

const CX = 840;
const CY = 360;
const SPOKES = 16;
const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/** Pulsing telemetry bars. Heights are a pure function of the frame. */
const Bars: React.FC<{ x0: number; seed: number }> = ({ x0, seed }) => {
  const frame = useCurrentFrame();
  const enter = interpolate(frame, [8, 30], [0, 1], {
    ...clamp,
    easing: Easing.out(Easing.cubic),
  });
  return (
    <g>
      {Array.from({ length: 14 }, (_, i) => {
        const base = 46 + ((i * 53 + seed * 29) % 100);
        const pulse = interpolate(
          (frame + i * 2 + seed) % 16,
          [0, 8, 16],
          [0, 1, 0],
        );
        const height = base * (0.35 + 0.65 * pulse) * enter;
        return (
          <rect
            key={i}
            x={x0 + i * 22}
            y={650 - height}
            width={12}
            height={height}
            rx={2}
            fill={i % 3 === 0 ? COLORS.coral : COLORS.line}
          />
        );
      })}
    </g>
  );
};

export const SceneMatrix: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const draw = interpolate(frame, [2, 26], [0, 1], {
    ...clamp,
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });
  const turn = interpolate(frame, [0, 44], [45, 0], {
    ...clamp,
    easing: Easing.bezier(0.2, 0.8, 0.2, 1),
  });
  const rise = spring({
    frame,
    fps,
    delay: 16,
    config: { damping: 14, stiffness: 180 },
  });
  const tagline = interpolate(frame, [30, 44], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: COLORS.obsidian }}>
      <Parallax depth={30} fill>
        <svg
          width={1680}
          height={720}
          viewBox="0 0 1680 720"
          style={{ position: "absolute", inset: 0 }}
        >
          {/* Cross-hair axes */}
          <line
            x1={0}
            y1={CY}
            x2={1680}
            y2={CY}
            stroke={COLORS.line}
            strokeWidth={2}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />
          <line
            x1={CX}
            y1={0}
            x2={CX}
            y2={720}
            stroke={COLORS.line}
            strokeWidth={2}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />

          {/* Spokes that converge on the ring, then disappear into it. */}
          {Array.from({ length: SPOKES }, (_, i) => {
            const angle = (i / SPOKES) * Math.PI * 2;
            const stagger = i * 0.8;
            const options = {
              ...clamp,
              easing: Easing.out(Easing.cubic),
            };
            const head = interpolate(
              frame,
              [stagger, stagger + 18],
              [1150, 235],
              options,
            );
            const tail = interpolate(
              frame,
              [stagger + 6, stagger + 24],
              [1150, 235],
              options,
            );
            return (
              <line
                key={i}
                x1={CX + Math.cos(angle) * tail}
                y1={CY + Math.sin(angle) * tail}
                x2={CX + Math.cos(angle) * head}
                y2={CY + Math.sin(angle) * head}
                stroke={i % 4 === 0 ? COLORS.coral : "#3A3A3E"}
                strokeWidth={i % 4 === 0 ? 3 : 2}
                strokeLinecap="round"
              />
            );
          })}

          <circle
            cx={CX}
            cy={CY}
            r={235}
            fill="none"
            stroke={COLORS.coral}
            strokeWidth={2}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
          />

          {/* Two counter-rotating wireframe squares */}
          <rect
            x={CX - 210}
            y={CY - 210}
            width={420}
            height={420}
            rx={6}
            fill="none"
            stroke={COLORS.coral}
            strokeWidth={2}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              rotate: `${turn}deg`,
            }}
          />
          <rect
            x={CX - 150}
            y={CY - 150}
            width={300}
            height={300}
            rx={6}
            fill="none"
            stroke="#4A4A50"
            strokeWidth={2}
            pathLength={1}
            strokeDasharray={1}
            strokeDashoffset={1 - draw}
            style={{
              transformBox: "fill-box",
              transformOrigin: "center",
              rotate: `${-turn}deg`,
            }}
          />
        </svg>
      </Parallax>

      <Parallax depth={10} fill>
        <svg
          width={1680}
          height={720}
          viewBox="0 0 1680 720"
          style={{ position: "absolute", inset: 0 }}
        >
          <Bars x0={110} seed={1} />
          <Bars x0={1262} seed={4} />
        </svg>
      </Parallax>

      <Parallax
        depth={18}
        fill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div
          style={{
            overflow: "hidden",
            fontSize: 250,
            fontWeight: 700,
            lineHeight: 0.9,
            letterSpacing: "-0.06em",
            color: COLORS.paper,
            padding: "0.2em 0.06em 0.16em",
            margin: "-0.2em 0 -0.16em",
          }}
        >
          <div style={{ translate: `0% ${(1 - rise) * 118}%` }}>
            dimeees<span style={{ color: COLORS.coral }}>.</span>
          </div>
        </div>
        <div
          style={{
            marginTop: 40,
            fontSize: 26,
            fontWeight: 500,
            letterSpacing: "0.32em",
            textTransform: "uppercase",
            color: COLORS.mute,
            opacity: tagline,
            translate: `0px ${(1 - tagline) * 14}px`,
          }}
        >
          Software engineering · Data · Motion
        </div>
      </Parallax>
    </AbsoluteFill>
  );
};
