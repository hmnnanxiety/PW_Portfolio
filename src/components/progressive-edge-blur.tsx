import "@/styles/progressive-edge-blur.css";

const levels = [1, 2, 4, 8, 12];

export function ProgressiveEdgeBlur() {
  return (["top", "bottom"] as const).map((edge) => (
    <div
      className="viewport-edge-blur"
      data-edge={edge}
      aria-hidden="true"
      key={edge}
    >
      {levels.map((level) => (
        <div className="viewport-edge-blur__layer" key={level} />
      ))}
    </div>
  ));
}
