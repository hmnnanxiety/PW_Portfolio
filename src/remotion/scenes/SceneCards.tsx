import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { COLORS } from "../reel-config";
import { Parallax } from "../Parallax";

const CARDS = [
  {
    index: "01",
    title: ["3D &", "MOTION"],
    stack: "Blender · After Effects · VFX",
    delay: 6,
    tilt: -3,
    lift: 22,
  },
  {
    index: "02",
    title: ["DATA", "SCIENCE"],
    stack: "Python · SQLite · Superset",
    delay: 14,
    tilt: 0,
    lift: -16,
  },
  {
    index: "03",
    title: ["UI/UX", "& DEV"],
    stack: "Figma · React · TypeScript",
    delay: 22,
    tilt: 3,
    lift: 22,
  },
] as const;

const Card: React.FC<{ card: (typeof CARDS)[number]; order: number }> = ({
  card,
  order,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  // Low damping on purpose: the overshoot is the "pop".
  const pop = spring({
    frame,
    fps,
    delay: card.delay,
    config: { damping: 10, stiffness: 140, mass: 0.9 },
  });
  const bob = interpolate(
    (frame + order * 9) % 60,
    [0, 15, 45, 60],
    [0, 7, -7, 0],
  );
  const underline = interpolate(
    frame,
    [card.delay + 10, card.delay + 32],
    [0, 100],
    {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
    },
  );

  return (
    <div
      style={{
        width: 470,
        height: 410,
        padding: 34,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxSizing: "border-box",
        borderRadius: 30,
        backgroundColor: COLORS.obsidian,
        border: "1px solid rgba(255, 255, 255, 0.14)",
        boxShadow: "0 40px 80px -30px rgba(0, 0, 0, 0.85)",
        opacity: interpolate(frame, [card.delay, card.delay + 6], [0, 1], {
          extrapolateLeft: "clamp",
          extrapolateRight: "clamp",
        }),
        scale: 0.55 + pop * 0.45,
        translate: `0px ${(1 - pop) * 90 + card.lift + bob}px`,
        rotate: `${card.tilt * pop}deg`,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: 26,
          fontWeight: 500,
          letterSpacing: "0.16em",
          color: COLORS.coral,
        }}
      >
        <span>{card.index}</span>
        <span
          style={{
            width: 16,
            height: 16,
            borderRadius: 999,
            backgroundColor: COLORS.coral,
          }}
        />
      </div>

      <div
        style={{
          fontSize: 82,
          fontWeight: 700,
          lineHeight: 0.95,
          letterSpacing: "-0.04em",
          color: COLORS.paper,
        }}
      >
        {card.title[0]}
        <br />
        {card.title[1]}
      </div>

      <div>
        <div
          style={{
            height: 3,
            width: `${underline}%`,
            backgroundColor: COLORS.coral,
            marginBottom: 18,
          }}
        />
        <div style={{ fontSize: 23, fontWeight: 400, color: COLORS.mute }}>
          {card.stack}
        </div>
      </div>
    </div>
  );
};

export const SceneCards: React.FC = () => {
  const frame = useCurrentFrame();
  const glide = interpolate(frame, [0, 70], [0, 260], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Parallax depth={10} fill>
        {/* Oversized, 45° rotated checkerboard that glides diagonally. */}
        <div
          style={{
            position: "absolute",
            left: -660,
            top: -1140,
            width: 3000,
            height: 3000,
            rotate: "45deg",
            scale: interpolate(frame, [0, 70], [1.15, 1], {
              extrapolateLeft: "clamp",
              extrapolateRight: "clamp",
            }),
            backgroundImage: `conic-gradient(${COLORS.coral} 25%, ${COLORS.graphite} 0 50%, ${COLORS.coral} 0 75%, ${COLORS.graphite} 0)`,
            backgroundSize: "200px 200px",
            backgroundPosition: `${glide}px 0px`,
          }}
        />
      </Parallax>

      {/* Keeps the cards legible against the bright squares. */}
      <AbsoluteFill
        style={{
          background:
            "radial-gradient(ellipse 62% 78% at 50% 50%, rgba(11, 11, 12, 0.9) 0%, rgba(11, 11, 12, 0.6) 62%, rgba(11, 11, 12, 0.12) 100%)",
        }}
      />

      <Parallax
        depth={26}
        fill
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 40,
        }}
      >
        {CARDS.map((card, order) => (
          <Card key={card.index} card={card} order={order} />
        ))}
      </Parallax>
    </AbsoluteFill>
  );
};
