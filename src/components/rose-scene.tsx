"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import { Suspense, useEffect, useMemo, useRef, type RefObject } from "react";
import {
  ACESFilmicToneMapping,
  Group,
  Mesh,
  MeshStandardMaterial,
  DoubleSide,
  MathUtils,
} from "three";

import { COLORAMA_GLSL_RAMP, coloramaGlslStops } from "@/lib/colorama-ramp";

import type { RoseTimeline } from "./blooming-rose-backdrop";
import { homeGL, useHomeScene } from "./use-home-scene";

type SceneProps = {
  active: boolean;
  reduced: boolean;
  progress: RefObject<RoseTimeline>;
};
const petals = Array.from({ length: 32 }, (_, i) => {
  const inner = i < 8,
    middle = i < 20;
  return {
    source: inner ? "Petal_Inner" : middle ? "Petal_Middle" : "Petal_Outer",
    angle: i * 2.399963,
    radius: inner ? 0.14 : middle ? 0.22 : 0.3,
    height: inner ? 0.1 : middle ? 0.05 : 0,
    scale: inner ? 1 : middle ? 1.05 : 1.15,
    closed: inner ? 0.04 : middle ? 0.09 : 0.15,
    open: inner ? 0.58 : middle ? 0.92 : 1.26,
    norm: i / 31,
  };
});

// Opalescent rim: view-dependent Fresnel x a slow drifting stripe (greyscale g),
// mapped through the shared Colorama ramp. Keep the core dark even when the rim faces the camera.
const RIM_PARS = /* glsl */ `
uniform float uTime;
varying vec3 vColoramaWorld;
${COLORAMA_GLSL_RAMP}
`;
const RIM_BODY = /* glsl */ `
{
  float coloramaFresnel = pow(1.0 - clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0), 1.55);
  float coloramaStripe = 0.5 + 0.5 * sin(
    dot(vColoramaWorld, vec3(0.62, 0.78, 0.0)) * 3.2
    + length(vColoramaWorld.xz) * 4.0
    - uTime * 0.28
  );
  float edge = smoothstep(0.01, .86, coloramaFresnel) * (.78 + .22 * coloramaStripe);
  // Hold the core in shadow and emit only along the grazing contours.
  diffuseColor.rgb *= mix(vec3(.08,.1,.24),vec3(.64,.24,.16),edge);
  totalEmissiveRadiance += infraredRamp(pow(edge,.68)) * (.16 + .98 * edge);
}
`;

function Flower({ active, reduced, progress }: SceneProps) {
  const { nodes, materials } = useGLTF(
    "/models/rose-petals.glb",
    "/models/draco/",
  );
  const rim = useMemo(
    () => ({
      uTime: { value: 0 },
      uColoramaStops: { value: coloramaGlslStops() },
    }),
    [],
  );
  const porcelain = useMemo(() => {
    const material = new MeshStandardMaterial({
      color: "#260912",
      emissive: "#0B0B0F",
      roughness: 0.38,
      metalness: 0.05,
      side: DoubleSide,
    });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = rim.uTime;
      shader.uniforms.uColoramaStops = rim.uColoramaStops;
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          "#include <common>\nvarying vec3 vColoramaWorld;",
        )
        .replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvColoramaWorld = (modelMatrix * vec4(transformed, 1.0)).xyz;",
        );
      shader.fragmentShader = shader.fragmentShader
        .replace("#include <common>", "#include <common>\n" + RIM_PARS)
        .replace(
          "#include <normal_fragment_maps>",
          "#include <normal_fragment_maps>\n" + RIM_BODY,
        );
    };
    material.customProgramCacheKey = () => "colorama-porcelain-v1";
    return material;
  }, [rim]);
  useEffect(
    () => () => {
      porcelain.dispose();
      for (const name of [
        "Rose_Core",
        "Petal_Inner",
        "Petal_Middle",
        "Petal_Outer",
      ]) {
        (nodes[name] as Mesh).geometry.dispose();
      }
      materials.Mat_RosePorcelain?.dispose();
    },
    [nodes, materials, porcelain],
  );
  const root = useRef<Group>(null),
    meshes = useRef<(Mesh | null)[]>([]);
  useHomeScene("rose", reduced || !active);
  const surface = useRef({ porcelain, rim });
  const input = useRef({ x: 0, y: 0, strength: 0, time: 0 });
  const motion = useRef({
    timeline: -1,
    x: 0,
    y: 0,
    breeze: 0,
    phase: 0,
  });
  useEffect(() => {
    if (!active || reduced) return;
    const target = input.current;
    function move(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      const x = MathUtils.clamp((2 * e.clientX) / innerWidth - 1, -1, 1),
        y = MathUtils.clamp(1 - (2 * e.clientY) / innerHeight, -1, 1);
      const speed =
        Math.hypot(x - target.x, y - target.y) /
        Math.max(0.016, (e.timeStamp - target.time) / 1000);
      target.strength =
        Math.min(1, speed * 0.4) * (1 - Math.min(1, Math.hypot(x, y) * 0.7));
      target.x = x;
      target.y = y;
      target.time = e.timeStamp;
    }
    function leave() {
      target.x = 0;
      target.y = 0;
      target.strength = 0;
    }
    function out(e: PointerEvent) {
      if (!e.relatedTarget) leave();
    }
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerout", out);
    window.addEventListener("blur", leave);
    return () => {
      leave();
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerout", out);
      window.removeEventListener("blur", leave);
    };
  }, [active, reduced]);
  useFrame((_, delta) => {
    const m = motion.current,
      p = input.current,
      dt = Math.min(delta, 0.05);
    const ease = 1 - Math.pow(1 - 0.085, 60 * dt);
    // One continuous playhead keeps the bud closed until growth finishes in either direction.
    const target = progress.current.entry + progress.current.bloom;
    const follow = target <= 1 ? 1 - Math.pow(0.9, 60 * dt) : ease;
    m.timeline = reduced
      ? 1.55
      : m.timeline < 0 || delta > 0.2
        ? target
        : MathUtils.lerp(m.timeline, target, follow);
    if (Math.abs(target - m.timeline) < 0.0001 && !reduced) m.timeline = target;
    const entry = Math.min(1, m.timeline);
    const growth = 1 - (1 - entry) ** 3;
    const bloom = Math.max(0, m.timeline - 1);
    const opacity = MathUtils.smoothstep(entry, 0, 0.2);
    const { porcelain, rim } = surface.current;
    porcelain.opacity = opacity;
    if (porcelain.transparent !== opacity < 1) {
      porcelain.transparent = opacity < 1;
      porcelain.depthWrite = opacity === 1;
      porcelain.needsUpdate = true;
    }
    root.current!.visible = opacity > 0.0001;
    root.current!.scale.setScalar(reduced ? 1 : growth * (1 + 0.08 * bloom));
    m.x = reduced ? 0 : MathUtils.lerp(m.x, p.x, ease);
    m.y = reduced ? 0 : MathUtils.lerp(m.y, p.y, ease);
    m.breeze = reduced ? 0 : MathUtils.lerp(m.breeze, p.strength, ease);
    p.strength *= Math.exp(-4 * dt);
    if (!reduced) m.phase += dt;
    // Reduced motion freezes the rim at a calm, fixed phase.
    rim.uTime.value = 1.7 + (reduced ? 0 : m.phase);
    root.current!.rotation.set(
      0.12 - m.y * 0.24 * growth,
      -1.15 * (1 - growth) + 1.9 * bloom + m.x * 0.24 * growth,
      0,
    );
    root.current!.position.set(
      0.09 * m.x * growth,
      -0.42 * (1 - growth) + 0.05 * m.y * growth,
      0,
    );
    petals.forEach((petal, i) => {
      const mesh = meshes.current[i];
      if (!mesh) return;
      const delay = (1 - petal.norm) * 0.38;
      const t = MathUtils.smoothstep(bloom, delay, delay + 0.62);
      const sway =
        reduced || i < 8
          ? 0
          : Math.sin(m.phase * 2.1 + petal.angle) *
            (0.008 + 0.06 * m.breeze) *
            petal.norm *
            growth *
            t;
      mesh.rotation.x = MathUtils.lerp(petal.closed, petal.open, t) + sway;
      mesh.rotation.z = sway * 0.45;
    });
  });
  return (
    <group ref={root} dispose={null}>
      <mesh
        geometry={(nodes.Rose_Core as Mesh).geometry}
        material={porcelain}
      />
      {petals.map((p, i) => (
        <group key={i} rotation-y={p.angle}>
          <mesh
            ref={(m) => {
              meshes.current[i] = m;
            }}
            geometry={(nodes[p.source] as Mesh).geometry}
            material={porcelain}
            position={[0, p.height, p.radius]}
            scale={p.scale}
          />
        </group>
      ))}
    </group>
  );
}
export default function RoseScene(props: SceneProps) {
  return (
    <Canvas
      dpr={[1, 1.25]}
      gl={{
        ...homeGL,
        toneMapping: ACESFilmicToneMapping,
        toneMappingExposure: 0.9,
      }}
      camera={{ position: [0, 3.55, 2.45], fov: 40 }}
      onCreated={({ camera, gl }) => {
        gl.setClearColor(0x0b0b0f, 0);
        camera.lookAt(0, 0.38, 0);
      }}
      frameloop="never"
    >
      <ambientLight intensity={0.025} />
      <directionalLight position={[-4, -3, -3]} color="#B3302C" intensity={6} />
      <directionalLight position={[4, -2, -4]} color="#EF7A35" intensity={5} />
      <directionalLight
        position={[-2, 1, -5]}
        color="#FFCF75"
        intensity={3.4}
      />
      <Suspense fallback={null}>
        <Flower {...props} />
      </Suspense>
    </Canvas>
  );
}
