// Layout coordinates exclude the base plane's visual translation on resize.
export function documentTop(element: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = element;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

export function observeLayout(elements: Element[], measure: () => void) {
  const observer = new ResizeObserver(measure);
  for (const el of new Set([document.body, ...elements])) observer.observe(el);
  window.addEventListener("resize", measure);
  measure();
  return () => {
    observer.disconnect();
    window.removeEventListener("resize", measure);
  };
}
