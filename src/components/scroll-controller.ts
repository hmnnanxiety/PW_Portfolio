import type Lenis from "lenis";

// SmoothScrollProvider owns the Lenis instance; other components can only ask
// it to scroll. Lenis is absent under reduced motion, so callers fall back to
// native scrolling.
let instance: Lenis | undefined;

let loaderLocked = false;

function stopAtTop(lenis: Lenis) {
  lenis.scrollTo(0, { immediate: true, force: true });
  lenis.stop();
}

export function setLoaderScrollLock(locked: boolean) {
  loaderLocked = locked;
  if (locked) {
    if (instance) stopAtTop(instance);
    else window.scrollTo({ top: 0, behavior: "instant" });
  } else {
    instance?.start();
  }
  document.documentElement.toggleAttribute("data-loader-active", locked);
  window.dispatchEvent(new Event("portfolio-loader-change"));
}

export function registerLenis(next: Lenis | undefined) {
  instance = next;
  if (loaderLocked && next) stopAtTop(next);
}

export function scrollToDocumentY(top: number, { instant = false } = {}) {
  const y = Math.max(0, Math.round(top));
  if (instance) {
    instance.scrollTo(y, instant ? { immediate: true } : { duration: 1.2 });
    return;
  }
  window.scrollTo({ top: y, behavior: instant ? "auto" : "smooth" });
}
