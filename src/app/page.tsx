import { RecedingStage } from "@/components/receding-stage";
import { AnimatedContent } from "@/components/reactbits/AnimatedContent";
import { BlobbyPreloader } from "@/components/blobby-preloader";
import { MorphingHeroTitle } from "@/components/morphing-hero-title";
import { HeroHeatwave } from "@/components/hero-heatwave";
import { HomeProjectShowcase } from "@/components/home-project-showcase";
import { WhatIDoDeck } from "@/components/what-i-do-deck";
import Image from "next/image";
import { HeroWorkLink } from "@/components/hero-work-link";
import { getPublishedProjects } from "@/lib/projects";
import { LogoStrip } from "@/components/logo-strip";
import { ScrollIntroduction } from "@/components/scroll-introduction";
import { FeaturedMarquee } from "@/components/featured-marquee";
import "@/styles/home-sections.css";
import "@/styles/motion-edition.css";
import "@/styles/home-stack.css";

export const dynamic = "force-dynamic";

export default function Home() {
  const published = getPublishedProjects().sort(
    (a, b) => (a.featuredOrder ?? Infinity) - (b.featuredOrder ?? Infinity),
  );
  return (
    <>
      <BlobbyPreloader />
      <RecedingStage>
        <section
          className="portfolio-hero edition-hero props-hero"
          aria-labelledby="intro-title"
        >
          <HeroHeatwave />
          <div className="edition-intro">
            <p className="intro-name">
              <span className="intro-avatar">
                <Image
                  src="/brand/hero/dimeees-hero-head-flat.png"
                  width={32}
                  height={32}
                  alt=""
                />
              </span>
              Dimas Satria Widjatmiko
            </p>
            <MorphingHeroTitle />
            <div className="edition-cta">
              <HeroWorkLink />
            </div>
          </div>
          <LogoStrip />
        </section>
        <ScrollIntroduction />
      </RecedingStage>
      <div className="home-midground">
        <WhatIDoDeck />
        <section
          tabIndex={-1}
          id="selected-work"
          className="featured-section"
          aria-labelledby="selected-title"
        >
          <AnimatedContent>
            <FeaturedMarquee />
          </AnimatedContent>
        </section>
      </div>
      <div className="home-sheet">
        <HomeProjectShowcase projects={published} />
      </div>
    </>
  );
}
