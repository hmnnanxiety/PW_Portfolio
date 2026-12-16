"use client";

// React Bits FallingText-TS-TW (see LICENSE.md). Use real anchors as the
// pieces and Matter's Runner/MouseConstraint for shared mouse and touch input.
import Matter from "matter-js";
import { usePathname } from "next/navigation";
import { useEffect, useRef, type ReactNode } from "react";
import { useReducedMotion } from "../use-reduced-motion";
interface Piece {
  element: HTMLElement;
  body: Matter.Body;
  w: number;
  h: number;
  x0: number;
  y0: number;
  px: number;
  py: number;
  pa: number;
  dx: number;
  dy: number;
  da: number;
  at: number;
  released: boolean;
  knocked?: boolean;
  pushed?: number;
}
const WALL = 400;
const STEP = 1000 / 120;
const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export function FallingText({
  children,
  trigger = "scroll",
  scatter = 0.5,
  bounciness = 0.2,
  stagger = 0.03,
}: {
  children: ReactNode;
  trigger?: "scroll" | "auto";
  scatter?: number;
  bounciness?: number;
  stagger?: number;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const path = usePathname();
  const travel = useRef(0);
  useEffect(() => {
    const container = containerRef.current;
    travel.current = 0;
    if (!container || reduced) return;
    const elements = Array.from(
      container.querySelectorAll<HTMLElement>("[data-piece]"),
    );
    const settingsRef = { current: { scatter, bounciness } };
    let visible = false,
      ready = false,
      running = false,
      width = 0,
      height = 0;
    let engine: Matter.Engine | undefined;
    const runner = Matter.Runner.create({ delta: STEP });
    // Drive Mouse through Pointer Events, keeping Matter's default touch/wheel
    // listeners off the scrolling page.
    const mouse = Matter.Mouse.create(document.createElement("div"));
    let grip: { id: number; x: number; y: number } | undefined;
    let pieces: Piece[] = [];
    const draw = (alpha: number) => {
      for (const piece of pieces) {
        const { body } = piece;
        const x = piece.px + (body.position.x - piece.px) * alpha;
        const y = piece.py + (body.position.y - piece.py) * alpha;
        const angle = piece.pa + (body.angle - piece.pa) * alpha;
        if (
          Math.abs(x - piece.dx) < 0.01 &&
          Math.abs(y - piece.dy) < 0.01 &&
          Math.abs(angle - piece.da) < 0.0001
        )
          continue;
        piece.dx = x;
        piece.dy = y;
        piece.da = angle;
        piece.element.style.transform = `translate3d(${(x - piece.w / 2).toFixed(2)}px, ${(y - piece.h / 2).toFixed(2)}px, 0) rotate(${angle.toFixed(4)}rad)`;
      }
    };

    const release = (piece: Piece) => {
      const s = settingsRef.current;
      piece.released = true;
      Matter.Body.setStatic(piece.body, false);
      Matter.Sleeping.set(piece.body, false);
      const kick = clamp(s.scatter, 0, 1) * (piece.knocked ? 0.4 : 1);
      Matter.Body.setVelocity(piece.body, {
        x: (Math.random() - 0.5) * 6 * kick,
        y: -Math.random() * 2.5 * kick,
      });
      Matter.Body.setAngularVelocity(
        piece.body,
        (Math.random() - 0.5) * 0.12 * kick,
      );
    };
    const stop = () => {
      if (running) Matter.Runner.stop(runner);
      running = false;
      mouse.button = -1;
      grip = undefined;
    };
    const clear = () => {
      stop();
      if (!engine) return;
      Matter.Composite.clear(engine.world, false);
      Matter.Engine.clear(engine);
      engine = undefined;
      pieces = [];
      delete container.dataset.phase;
      elements.forEach((el) => el.removeAttribute("style"));
    };
    function fall() {
      if (!container) return;
      width = container.clientWidth;
      height = container.clientHeight;
      const rects = elements.map((el) => ({
        x: el.offsetLeft,
        y: el.offsetTop,
        w: el.offsetWidth,
        h: el.offsetHeight,
      }));
      const world = Matter.Engine.create({
        enableSleeping: true,
        positionIterations: 10,
        velocityIterations: 8,
      });
      engine = world;
      const wall = { isStatic: true, friction: 0.8 };
      const walls = [
        Matter.Bodies.rectangle(
          width / 2,
          height + WALL / 2,
          width + WALL * 2,
          WALL,
          wall,
        ),
        Matter.Bodies.rectangle(
          width / 2,
          -WALL / 2,
          width + WALL * 2,
          WALL,
          wall,
        ),
        Matter.Bodies.rectangle(-WALL / 2, height / 2, WALL, height, wall),
        Matter.Bodies.rectangle(
          width + WALL / 2,
          height / 2,
          WALL,
          height,
          wall,
        ),
      ];
      const order = elements.map((_, i) => i).sort(() => Math.random() - 0.5);
      const s = settingsRef.current;
      pieces = elements.map((element, index) => {
        const rect = rects[index];
        const variant = element.matches(".fall-word") ? "text" : "tiles";
        const radius = Math.max(
          0,
          Math.min(
            variant === "tiles" ? rect.h * 0.28 : 4,
            rect.w / 2 - 1,
            rect.h / 2 - 1,
          ),
        );
        const body = Matter.Bodies.rectangle(
          rect.x + rect.w / 2,
          rect.y + rect.h / 2,
          Math.max(2, rect.w - 1),
          Math.max(2, rect.h - 1),
          {
            chamfer: radius > 0.5 ? { radius } : undefined,
            restitution: clamp(s.bounciness, 0, 1),
            friction: 0.4,
            frictionStatic: 0.8,
            frictionAir: 0.012,
            density: 0.0015,
            slop: 0.02,
          },
        );
        Matter.Body.setStatic(body, true);
        Object.assign(element.style, {
          position: "absolute",
          top: "0",
          left: "0",
          width: rect.w + "px",
          height: rect.h + "px",
          margin: 0,
        });
        return {
          element,
          body,
          w: rect.w,
          h: rect.h,
          x0: rect.x,
          y0: rect.y,
          px: body.position.x,
          py: body.position.y,
          pa: 0,
          dx: NaN,
          dy: NaN,
          da: NaN,
          at: order.indexOf(index) * stagger * 1000,
          released: false,
        };
      });
      container.dataset.phase = "falling";
      draw(1);
      const byBody = new Map(pieces.map((p) => [p.body, p]));
      const constraint = Matter.MouseConstraint.create(world, {
        mouse,
        constraint: {
          stiffness: 0.2,
          damping: 0.1,
          render: { visible: false },
        },
      });
      Matter.Composite.add(world.world, [
        ...walls,
        ...pieces.map((p) => p.body),
        constraint,
      ]);
      Matter.Events.on(world, "collisionStart", (event) => {
        const down = Math.sign(world.gravity.y) || 1;
        for (const pair of event.pairs) {
          const a = byBody.get(pair.bodyA);
          const b = byBody.get(pair.bodyB);
          if (!a || !b || a.released === b.released) continue;
          const [moving, still] = a.released ? [a, b] : [b, a];
          if (
            (still.body.position.y - moving.body.position.y) * down >
            still.h * 0.25
          )
            still.knocked = true;
        }
      });
      Matter.Events.on(world, "beforeUpdate", () => {
        for (const piece of pieces) {
          if (
            !piece.released &&
            (world.timing.timestamp >= piece.at || piece.knocked)
          )
            release(piece);
          piece.px = piece.body.position.x;
          piece.py = piece.body.position.y;
          piece.pa = piece.body.angle;
        }
      });
      Matter.Events.on(world, "afterUpdate", () => draw(1));
    }
    function sync() {
      if (!visible || document.hidden || !ready) {
        stop();
        return;
      }
      if (!engine) fall();
      if (!running && engine) {
        running = true;
        Matter.Runner.run(runner, engine);
      }
    }
    const updateMouse = (event: PointerEvent) => {
      const box = container.getBoundingClientRect();
      mouse.position.x = ((event.clientX - box.left) * width) / box.width;
      mouse.position.y = ((event.clientY - box.top) * height) / box.height;
    };
    const down = (event: PointerEvent) => {
      travel.current = 0;
      if (!running || event.button !== 0 || grip) return;
      const hit =
        event.target instanceof Element &&
        event.target.closest<HTMLElement>("[data-piece]");
      if (!hit) return;
      grip = { id: event.pointerId, x: event.clientX, y: event.clientY };
      hit.setPointerCapture(event.pointerId);
      updateMouse(event);
      mouse.button = 0;
    };
    const move = (event: PointerEvent) => {
      if (grip?.id !== event.pointerId) return;
      travel.current = Math.max(
        travel.current,
        Math.hypot(event.clientX - grip.x, event.clientY - grip.y),
      );
      updateMouse(event);
    };
    const up = (event: PointerEvent) => {
      if (grip?.id !== event.pointerId) return;
      move(event);
      mouse.button = -1;
      grip = undefined;
    };
    const footer = container.closest("footer");
    const anchor = footer?.previousElementSibling;
    const curtain = path === "/" && anchor?.matches(".curtain-anchor");
    // A bottom-sticky arena intersects the viewport long before the sheet
    // uncovers it. The copyright clears the sheet before the arena does.
    let io: IntersectionObserver | undefined;
    let lastInset = -1;
    function measureCurtain() {
      if (!container) return;
      const pinned = Boolean(
        curtain &&
        footer &&
        innerHeight >= 640 &&
        footer.offsetHeight + 76 <= innerHeight,
      );
      footer?.toggleAttribute("data-curtain", pinned);
      const inset =
        pinned && footer
          ? Math.max(
              0,
              footer.clientHeight -
                container.offsetTop -
                container.offsetHeight,
            )
          : 0;
      if (io && lastInset === inset) return;
      lastInset = inset;
      io?.disconnect();
      io = new IntersectionObserver(
        ([entry]) => {
          visible = entry.isIntersecting;
          sync();
        },
        { rootMargin: `0px 0px -${inset}px 0px` },
      );
      io.observe(pinned && anchor ? anchor : container);
    }
    measureCurtain();
    const resize = new ResizeObserver(() => {
      measureCurtain();
      if (
        engine &&
        (container.clientWidth !== width || container.clientHeight !== height)
      ) {
        clear();
        sync();
      }
    });
    resize.observe(container);
    if (footer) resize.observe(footer);
    const handlers = new AbortController();
    const options = { signal: handlers.signal };
    window.addEventListener("resize", measureCurtain, options);
    footer?.addEventListener(
      "focusin",
      (event) => {
        if (
          footer.hasAttribute("data-curtain") &&
          event.target instanceof HTMLElement &&
          event.target.matches(":focus-visible")
        ) {
          anchor?.scrollIntoView({ block: "start", behavior: "instant" });
        }
      },
      options,
    );
    document.addEventListener("visibilitychange", sync, options);
    container.addEventListener("pointerdown", down, options);
    container.addEventListener("pointermove", move, options);
    container.addEventListener("pointerup", up, options);
    container.addEventListener("pointercancel", up, options);
    container.addEventListener("lostpointercapture", up, options);
    document.fonts.ready.then(() => {
      if (!handlers.signal.aborted) {
        ready = true;
        sync();
      }
    });
    return () => {
      handlers.abort();
      io?.disconnect();
      footer?.removeAttribute("data-curtain");
      resize.disconnect();
      clear();
    };
  }, [path, reduced, scatter, stagger, bounciness]);
  return (
    <div
      ref={containerRef}
      className="falling-arena relative overflow-hidden"
      data-trigger={trigger}
      onDragStart={(e) => e.preventDefault()}
      onClickCapture={(e) => {
        if (!reduced && e.detail !== 0 && travel.current >= 5) {
          e.preventDefault();
          e.stopPropagation();
        }
      }}
    >
      {children}
    </div>
  );
}
