"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { DynamicDrawUsage, InstancedMesh, MathUtils, Object3D } from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { observeLayout } from "./observe-layout";
import { homeGL, useHomeScene } from "./use-home-scene";
import { useReducedMotion } from "./use-reduced-motion";

const COUNT = 44;
const TAU = Math.PI * 2;
// Reserve a little transparent drawing space past the fold for the last bevel.
const BLEED = 0.08;

function Ribbon() {
  const reduced = useReducedMotion();
  useHomeScene("hero", reduced);
  const mesh = useRef<InstancedMesh>(null);
  const geometry = useMemo(
    () => new RoundedBoxGeometry(0.145, 1.84, 0.94, 3, 0.065),
    [],
  );
  const pose = useMemo(() => new Object3D(), []);
  const motion = useRef({
    angles: new Float32Array(COUNT),
    velocities: new Float32Array(COUNT),
    phase: 0,
    scroll: 0,
    pointerX: -10,
    pointerY: -10,
    top: 0,
    height: 1,
  });

  useLayoutEffect(() => {
    const instances = mesh.current!;
    instances.instanceMatrix.setUsage(DynamicDrawUsage);
    // R3F owns the instanced mesh and its declarative standard material.
    return () => geometry.dispose();
  }, [geometry]);

  useEffect(() => {
    if (reduced) return;
    const hero = document.querySelector<HTMLElement>(".portfolio-hero")!;
    const m = motion.current;
    let left = 0,
      width = 1;
    const unmeasure = observeLayout([hero], () => {
      const bounds = hero.getBoundingClientRect();
      m.top = bounds.top + window.scrollY;
      m.height = bounds.height;
      left = bounds.left;
      width = bounds.width;
    });
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      m.pointerX = (event.clientX - left) / width - 0.5;
      m.pointerY = 0.5 - (event.pageY - m.top) / m.height;
    };
    const leave = () => {
      m.pointerX = m.pointerY = -10;
    };
    hero.addEventListener("pointermove", move, { passive: true });
    hero.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    return () => {
      unmeasure();
      leave();
      hero.removeEventListener("pointermove", move);
      hero.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
    };
  }, [reduced]);

  useFrame(({ viewport }, delta) => {
    const plates = mesh.current!;
    const m = motion.current;
    const dt = Math.min(delta, 0.032);
    const sx = viewport.width / 11.7;
    const heroHeight = viewport.height / (1 + BLEED);
    const sy = heroHeight / 6.4;
    const centerY = (viewport.height - heroHeight) / 2;
    const unit = Math.min(sx * 1.5, sy);
    const offset = MathUtils.clamp((window.scrollY - m.top) / m.height, 0, 1);
    m.scroll = reduced ? 0 : MathUtils.damp(m.scroll, offset, 9, dt);
    m.phase = reduced ? 0 : m.phase + dt * 0.72;
    for (let i = 0; i < COUNT; i++) {
      // Tangent-aligned plates on a diagonal S, in 11.7 × 6.4 design units.
      const t = i / (COUNT - 1);
      const a = t * TAU;
      const x = (-4.8 + 9.6 * t - 0.93 * Math.sin(a)) * sx;
      const y = (3.1 - 6.3 * t - 0.42 * Math.sin(a) + m.scroll * 0.65) * sy;
      const dx = (9.6 - 0.93 * TAU * Math.cos(a)) * sx;
      const dy = (-6.3 - 0.42 * TAU * Math.cos(a)) * sy;
      const px = (m.pointerX * viewport.width - x) / unit;
      const py = (m.pointerY * heroHeight - y) / unit;
      const proximity = Math.max(0, 1 - (px * px + py * py) / 3.6);
      const force =
        (proximity * 0.85 - m.angles[i]) * 145 - m.velocities[i] * 18;
      m.velocities[i] = reduced ? 0 : m.velocities[i] + force * dt;
      m.angles[i] = reduced ? 0 : m.angles[i] + m.velocities[i] * dt;

      const twist = a * 1.14 + 0.45 + 0.33 * Math.sin(a * 1.8 - m.phase);
      const taper =
        (0.55 + 0.5 * Math.sin(a) ** 2) *
        (1 - 0.19 * MathUtils.smoothstep(t, 0.65, 0.84));
      pose.position.set(x, y + centerY, -0.4 + 0.9 * t + 0.32 * Math.sin(a * 2));
      pose.rotation.set(
        twist + m.angles[i] + m.scroll * 1.1,
        0.52 + 0.32 * Math.cos(a * 1.5 + m.phase),
        Math.atan2(dy, dx) + 0.12 * Math.sin(a + m.phase),
        "ZYX",
      );
      pose.scale.set(Math.hypot(dx, dy) / 11.8, unit * taper, unit * taper);
      pose.updateMatrix();
      plates.setMatrixAt(i, pose.matrix);
    }
    plates.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={mesh}
      args={[geometry, undefined, COUNT]}
      frustumCulled={false}
    >
      <meshStandardMaterial color="#FAF9F6" roughness={0.34} metalness={0.04} />
    </instancedMesh>
  );
}

export default function RibbonScene() {
  return (
    <Canvas
      style={{ height: (1 + BLEED) * 100 + "%" }}
      orthographic
      camera={{ position: [0, 0, 10], zoom: 100 }}
      frameloop="never"
      dpr={[1, 1.25]}
      gl={homeGL}
    >
      <hemisphereLight args={["#ffffff", "#c1bcb4", 1.55]} />
      <directionalLight position={[-4, 6, 4]} intensity={2.05} />
      <directionalLight position={[4, 1, -2]} intensity={1.25} />
      <Ribbon />
    </Canvas>
  );
}
