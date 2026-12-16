import { useThree } from "@react-three/fiber";
import { useLayoutEffect } from "react";
import { registerScene, type SceneName } from "./home-frames";

export const homeGL = {
  alpha: true,
  antialias: typeof window === "undefined" || window.devicePixelRatio <= 1,
  stencil: false,
  powerPreference: "high-performance" as const,
};

export function useHomeScene(name: SceneName, reduced: boolean) {
  const advance = useThree((state) => state.advance);
  const size = useThree((state) => state.size);
  useLayoutEffect(() => {
    return registerScene(name, { advance, reduced, dirty: true });
  }, [advance, name, reduced, size.width, size.height]);
}
