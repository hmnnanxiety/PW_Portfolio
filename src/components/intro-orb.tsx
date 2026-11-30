"use client";

import { useEffect, useRef } from "react";

export function IntroOrb({ active }: { active: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!active || !canvas.current) return;
    const element = canvas.current;
    let stopped = false;
    let dispose = () => {};
    void import("three").then((T) => {
      if (stopped) return;
      let renderer: import("three").WebGLRenderer;
      try {
        renderer = new T.WebGLRenderer({
          canvas: element,
          alpha: true,
          antialias: true,
        });
      } catch {
        return;
      }
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
      renderer.setSize(44, 44, false);
      const scene = new T.Scene();
      const camera = new T.OrthographicCamera(-1.3, 1.3, 1.3, -1.3, 0.1, 10);
      camera.position.z = 4;
      const red = new T.MeshStandardMaterial({ color: 0xff4d4d, roughness: 1 });
      const white = new T.MeshBasicMaterial({ color: 0xffffff });
      const ball = new T.Mesh(new T.SphereGeometry(0.78, 24, 16), red);
      ball.position.y = 0.22;
      const iris = new T.Mesh(new T.TorusGeometry(0.25, 0.055, 8, 24), white);
      iris.position.z = 0.74;
      ball.add(iris);
      const stand = new T.Mesh(new T.ConeGeometry(0.49, 0.62, 18), red);
      stand.position.y = -0.81;
      const light = new T.DirectionalLight(0xffffff, 2);
      light.position.set(-2, 3, 4);
      scene.add(ball, stand, light, new T.AmbientLight(0xffffff, 1.6));
      let x = 0,
        y = 0,
        frame = 0;
      function move(e: PointerEvent) {
        const box = element.getBoundingClientRect();
        y = Math.atan2(e.clientX - box.left - 22, 280);
        x = -Math.atan2(e.clientY - box.top - 22, 280);
      }
      function draw() {
        ball.rotation.x = T.MathUtils.lerp(ball.rotation.x, x, 0.09);
        ball.rotation.y = T.MathUtils.lerp(ball.rotation.y, y, 0.09);
        renderer.render(scene, camera);
        frame = requestAnimationFrame(draw);
      }
      element.style.opacity = "1";
      window.addEventListener("pointermove", move, { passive: true });
      draw();
      dispose = () => {
        cancelAnimationFrame(frame);
        window.removeEventListener("pointermove", move);
        [ball, iris, stand].forEach((m) => m.geometry.dispose());
        red.dispose();
        white.dispose();
        renderer.dispose();
        element.style.opacity = "0";
      };
    });
    return () => {
      stopped = true;
      dispose();
    };
  }, [active]);
  return (
    <span className="intro-orb">
      <canvas ref={canvas} width="44" height="44" />
    </span>
  );
}
