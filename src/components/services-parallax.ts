import gsap from "gsap";

export function animateServicesPointer(scene: HTMLElement) {
  const layers = Array.from(
    scene.querySelectorAll<HTMLElement>(".services-atmosphere span"),
  );
  const lights = Array.from(
    scene.querySelectorAll<HTMLElement>(".service-light"),
  );
  const steer = (element: HTMLElement, duration: number) => ({
    x: gsap.quickTo(element, "x", { duration, ease: "power2.out" }),
    y: gsap.quickTo(element, "y", { duration, ease: "power2.out" }),
  });
  const drift = layers.map((layer) => steer(layer, 0.6));
  const spotlights = new Map(
    lights.map((light) => [light.closest(".service-card"), steer(light, 0.35)]),
  );
  let lit: HTMLElement | null = null;

  function lightCard(card: HTMLElement | null) {
    if (lit === card) return;
    if (lit) delete lit.dataset.lit;
    lit = card;
    if (lit) lit.dataset.lit = "";
  }

  function onMove(event: PointerEvent) {
    if (event.pointerType === "touch" || !(event.target instanceof Element))
      return;
    const bounds = scene.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y =
      (event.clientY - bounds.top) /
        Math.min(bounds.height, window.innerHeight) -
      0.5;
    drift.forEach(({ x: moveX, y: moveY }, index) => {
      const range = index === 0 ? 18 : 46;
      moveX(x * range);
      moveY(gsap.utils.clamp(-0.5, 0.5, y) * range);
    });

    const card = event.target.closest<HTMLElement>(".service-card");
    lightCard(card);
    const spotlight = spotlights.get(card);
    if (card && spotlight) {
      const rect = card.getBoundingClientRect();
      spotlight.x(event.clientX - rect.left);
      spotlight.y(event.clientY - rect.top);
    }
  }

  function reset() {
    drift.forEach(({ x, y }) => {
      x(0);
      y(0);
    });
    lightCard(null);
  }

  scene.addEventListener("pointermove", onMove);
  scene.addEventListener("pointerleave", reset);
  return () => {
    scene.removeEventListener("pointermove", onMove);
    scene.removeEventListener("pointerleave", reset);
    lightCard(null);
  };
}
