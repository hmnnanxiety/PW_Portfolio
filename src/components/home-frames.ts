export type SceneName = "hero" | "rose";
type Scene = {
  advance: (seconds: number, runGlobalEffects: boolean) => void;
  dirty: boolean;
  reduced: boolean;
};

const scenes: Partial<Record<SceneName, Scene>> = {};
let disconnect: (() => void) | undefined;
let frame = 0;
export function schedule() {
  if (!frame && !document.hidden) frame = requestAnimationFrame(paint);
}

// Keep one clock, but let each visible canvas finish its own exit.
function paint(time: number) {
  frame = 0;
  if (document.hidden) return;
  for (const scene of [scenes.hero, scenes.rose]) {
    if (!scene || (!scene.dirty && scene.reduced)) continue;
    scene.dirty = false;
    scene.advance(time / 1000, false);
    if (!scene.reduced) schedule();
  }
}
function connect() {
  document.addEventListener("visibilitychange", schedule);
  return () => {
    document.removeEventListener("visibilitychange", schedule);
    cancelAnimationFrame(frame);
    frame = 0;
  };
}

export function registerScene(name: SceneName, scene: Scene) {
  scenes[name] = scene;
  disconnect ??= connect();
  schedule();
  return () => {
    if (scenes[name] === scene) delete scenes[name];
    if (!scenes.hero && !scenes.rose) {
      disconnect?.();
      disconnect = undefined;
    }
  };
}
