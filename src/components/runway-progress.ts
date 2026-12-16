export function runwayProgress(runway: HTMLElement) {
  const stage = runway.firstElementChild;
  if (!stage) return 1;
  const distance = runway.offsetHeight - stage.clientHeight;
  if (distance <= 1) return 1;
  return Math.max(
    0,
    Math.min(1, -runway.getBoundingClientRect().top / distance),
  );
}
