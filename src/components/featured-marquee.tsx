import { ScrollVelocity } from "./reactbits/ScrollVelocity";
export function FeaturedMarquee() {
  return (
    <div className="featured-marquee" data-preset="skew">
      <h2 id="selected-title" className="sr-only">
        selected works!
      </h2>
      <div aria-hidden="true">
        <ScrollVelocity
          texts={["selected works!"]}
          velocity={70}
          fadeEdges
          skewWithVelocity={16}
          scaleWithVelocity={0.18}
          fontSize={104}
          fontWeight={900}
          gap={48}
          parallaxStyle={{
            paddingBlock: ".14em",
            fontSize: "clamp(48px,8vw,104px)",
          }}
        />
      </div>
    </div>
  );
}
